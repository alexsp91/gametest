const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get all subjects
router.get('/subjects', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, description, is_premium FROM subjects ORDER BY is_premium, name'
    );
    res.json({ subjects: result.rows });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get mixed questions from all subjects
router.get('/questions', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Get random questions from all subjects (excluding premium subjects for guests)
    let query;
    let params;

    if (req.user) {
      // Authenticated users can get questions from all subjects (excluding premium unless subscribed)
      query = `
        SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, 
               q.correct_answer, q.difficulty_level, q.explanation
        FROM questions q
        JOIN subjects s ON q.subject_id = s.id
        WHERE s.is_premium = FALSE 
           OR EXISTS (
             SELECT 1 FROM user_subscriptions us
             JOIN question_packs qp ON us.question_pack_id = qp.id
             WHERE us.user_id = $1 
               AND qp.subject_id = s.id 
               AND us.is_active = TRUE
           )
        ORDER BY RANDOM() 
        LIMIT $2
      `;
      params = [req.user.id, parseInt(limit)];
    } else {
      // Guests get questions from non-premium subjects only
      query = `
        SELECT q.id, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, 
               q.correct_answer, q.difficulty_level, q.explanation
        FROM questions q
        JOIN subjects s ON q.subject_id = s.id
        WHERE s.is_premium = FALSE
        ORDER BY RANDOM() 
        LIMIT $1
      `;
      params = [parseInt(limit)];
    }

    const result = await pool.query(query, params);

    // Include correct_answer for quiz play (needed for immediate feedback)
    const questions = result.rows.map(q => ({
      id: q.id,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_answer: q.correct_answer,
      difficulty_level: q.difficulty_level
    }));

    res.json({ 
      questions
    });

  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit quiz answers
router.post('/submit', authenticateToken, async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers array is required' });
    }

    // Create quiz session (no subject_id needed for mixed quiz)
    const sessionResult = await pool.query(
      'INSERT INTO user_quiz_sessions (user_id, total_questions) VALUES ($1, $2) RETURNING id',
      [req.user.id, answers.length]
    );

    const sessionId = sessionResult.rows[0].id;
    let correctCount = 0;

    // Process each answer
    for (const answer of answers) {
      const { questionId, userAnswer } = answer;

      // Get correct answer
      const questionResult = await pool.query(
        'SELECT correct_answer FROM questions WHERE id = $1',
        [questionId]
      );

      if (questionResult.rows.length === 0) {
        continue; // Skip invalid questions
      }

      const correctAnswer = questionResult.rows[0].correct_answer;
      const isCorrect = userAnswer === correctAnswer;

      if (isCorrect) {
        correctCount++;
      }

      // Store user answer
      await pool.query(
        'INSERT INTO user_answers (session_id, question_id, user_answer, is_correct) VALUES ($1, $2, $3, $4)',
        [sessionId, questionId, userAnswer, isCorrect]
      );
    }

    // Update session with final score
    await pool.query(
      'UPDATE user_quiz_sessions SET score = $1, completed_at = CURRENT_TIMESTAMP WHERE id = $2',
      [correctCount, sessionId]
    );

    res.json({
      sessionId,
      score: correctCount,
      totalQuestions: answers.length,
      percentage: Math.round((correctCount / answers.length) * 100)
    });

  } catch (error) {
    console.error('Error submitting quiz:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's quiz history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;

    const result = await pool.query(
      `SELECT uqs.id, uqs.score, uqs.total_questions, uqs.completed_at, s.name as subject_name
       FROM user_quiz_sessions uqs
       JOIN subjects s ON uqs.subject_id = s.id
       WHERE uqs.user_id = $1 AND uqs.completed_at IS NOT NULL
       ORDER BY uqs.completed_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, parseInt(limit), parseInt(offset)]
    );

    res.json({ sessions: result.rows });
  } catch (error) {
    console.error('Error fetching quiz history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { subjectId, limit = 10 } = req.query;

    let query, params;

    if (subjectId) {
      // Subject-specific leaderboard
      query = `
        SELECT u.email, uqs.score, uqs.total_questions, uqs.completed_at
        FROM user_quiz_sessions uqs
        JOIN users u ON uqs.user_id = u.id
        WHERE uqs.subject_id = $1 AND uqs.completed_at IS NOT NULL
        ORDER BY uqs.score DESC, uqs.completed_at ASC
        LIMIT $2
      `;
      params = [subjectId, parseInt(limit)];
    } else {
      // Global leaderboard
      query = `
        SELECT u.email, AVG(uqs.score) as avg_score, COUNT(uqs.id) as total_quizzes
        FROM user_quiz_sessions uqs
        JOIN users u ON uqs.user_id = u.id
        WHERE uqs.completed_at IS NOT NULL
        GROUP BY u.id, u.email
        HAVING COUNT(uqs.id) >= 3
        ORDER BY avg_score DESC
        LIMIT $1
      `;
      params = [parseInt(limit)];
    }

    const result = await pool.query(query, params);
    res.json({ leaderboard: result.rows });

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;


