const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Mock database pool for demo without PostgreSQL
const mockPool = {
  query: async (text, params) => {
    console.log('Mock query:', text, params);
    
    if (text.includes('subjects')) {
      return { rows: mockSubjects };
    }
    
    if (text.includes('questions') && params) {
      const subjectId = params[0];
      const limit = params[1] || 10;
      const filteredQuestions = mockQuestions.filter(q => q.subject_id == subjectId);
      const limitedQuestions = filteredQuestions.slice(0, limit);
      return { rows: limitedQuestions };
    }
    
    if (text.includes('INSERT INTO user_quiz_sessions')) {
      return { rows: [{ id: Math.floor(Math.random() * 1000) }] };
    }
    
    if (text.includes('SELECT correct_answer FROM questions')) {
      const questionId = params[0];
      const question = mockQuestions.find(q => q.id == questionId);
      return { rows: [{ correct_answer: question?.correct_answer || 'A' }] };
    }
    
    if (text.includes('UPDATE user_quiz_sessions')) {
      return { rows: [] };
    }
    
    if (text.includes('INSERT INTO user_answers')) {
      return { rows: [] };
    }
    
    return { rows: [] };
  }
};

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware - Configure helmet to allow inline scripts for demo
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration - Allow all origins for demo
app.use(cors({
  origin: true,
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static('public'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: 'development'
  });
});

// Mock data for demonstration
const mockSubjects = [
  { id: 1, name: 'Mathematics', description: 'Math problems and concepts', is_premium: false },
  { id: 2, name: 'History', description: 'Historical facts and events', is_premium: false },
  { id: 3, name: 'Science', description: 'Scientific concepts and discoveries', is_premium: false },
  { id: 4, name: 'Advanced Mathematics', description: 'Advanced math topics', is_premium: true }
];

const mockQuestions = [
  {
    id: 1,
    question_text: "What is 2 + 2?",
    option_a: "3",
    option_b: "4",
    option_c: "5",
    option_d: "6",
    correct_answer: "B",
    explanation: "Basic addition: 2 + 2 = 4",
    difficulty_level: 1,
    subject_id: 1
  },
  {
    id: 2,
    question_text: "Who was the first President of the United States?",
    option_a: "Thomas Jefferson",
    option_b: "George Washington",
    option_c: "John Adams",
    option_d: "Benjamin Franklin",
    correct_answer: "B",
    explanation: "George Washington was the first President of the United States (1789-1797)",
    difficulty_level: 2,
    subject_id: 2
  },
  {
    id: 3,
    question_text: "What is the chemical symbol for water?",
    option_a: "H2O",
    option_b: "CO2",
    option_c: "NaCl",
    option_d: "O2",
    correct_answer: "A",
    explanation: "Water is composed of two hydrogen atoms and one oxygen atom: H2O",
    difficulty_level: 1,
    subject_id: 3
  },
  {
    id: 4,
    question_text: "What is the derivative of x²?",
    option_a: "x",
    option_b: "2x",
    option_c: "x²",
    option_d: "2x²",
    correct_answer: "B",
    explanation: "Using the power rule: d/dx(x²) = 2x",
    difficulty_level: 4,
    subject_id: 1
  },
  {
    id: 5,
    question_text: "In which year did World War II end?",
    option_a: "1944",
    option_b: "1945",
    option_c: "1946",
    option_d: "1947",
    correct_answer: "B",
    explanation: "World War II ended in 1945 with the surrender of Japan",
    difficulty_level: 2,
    subject_id: 2
  },
  {
    id: 6,
    question_text: "What is the capital of France?",
    option_a: "London",
    option_b: "Berlin",
    option_c: "Paris",
    option_d: "Madrid",
    correct_answer: "C",
    explanation: "Paris is the capital and largest city of France",
    difficulty_level: 1,
    subject_id: 2
  },
  {
    id: 7,
    question_text: "What is the speed of light?",
    option_a: "300,000 km/s",
    option_b: "299,792,458 m/s",
    option_c: "186,000 miles/s",
    option_d: "All of the above",
    correct_answer: "D",
    explanation: "The speed of light is approximately 299,792,458 meters per second",
    difficulty_level: 3,
    subject_id: 3
  },
  {
    id: 8,
    question_text: "What is 15 × 8?",
    option_a: "100",
    option_b: "120",
    option_c: "140",
    option_d: "160",
    correct_answer: "B",
    explanation: "15 × 8 = 120",
    difficulty_level: 2,
    subject_id: 1
  },
  {
    id: 9,
    question_text: "Who painted the Mona Lisa?",
    option_a: "Vincent van Gogh",
    option_b: "Pablo Picasso",
    option_c: "Leonardo da Vinci",
    option_d: "Michelangelo",
    correct_answer: "C",
    explanation: "Leonardo da Vinci painted the Mona Lisa between 1503-1519",
    difficulty_level: 2,
    subject_id: 2
  },
  {
    id: 10,
    question_text: "What is the largest planet in our solar system?",
    option_a: "Earth",
    option_b: "Saturn",
    option_c: "Jupiter",
    option_d: "Neptune",
    correct_answer: "C",
    explanation: "Jupiter is the largest planet in our solar system",
    difficulty_level: 1,
    subject_id: 3
  }
];

// Mock users for demonstration
const mockUsers = new Map();
let nextUserId = 1;

// Authentication routes
app.post('/api/auth/register', (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  if (mockUsers.has(email)) {
    return res.status(400).json({ error: 'User already exists with this email' });
  }

  const user = {
    id: nextUserId++,
    email,
    created_at: new Date().toISOString()
  };

  mockUsers.set(email, { user, password });

  res.status(201).json({
    message: 'User created successfully',
    user,
    token: 'mock-jwt-token-' + user.id
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const userData = mockUsers.get(email);
  if (!userData || userData.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({
    message: 'Login successful',
    user: userData.user,
    token: 'mock-jwt-token-' + userData.user.id
  });
});

app.get('/api/auth/profile', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const userId = token.split('-').pop();
  const user = Array.from(mockUsers.values()).find(u => u.user.id == userId)?.user;
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user });
});

// Quiz routes
app.get('/api/quiz/subjects', async (req, res) => {
  try {
    const result = await mockPool.query(
      'SELECT id, name, description, is_premium FROM subjects ORDER BY is_premium, name'
    );
    res.json({ subjects: result.rows });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/quiz/questions', async (req, res) => {
  try {
    const { subjectId, limit = 10 } = req.query;
    
    if (!subjectId) {
      return res.status(400).json({ error: 'Subject ID is required' });
    }

    // Get random questions for the subject
    const result = await mockPool.query(
      `SELECT id, question_text, option_a, option_b, option_c, option_d, 
              difficulty_level, explanation
       FROM questions 
       WHERE subject_id = $1 
       ORDER BY RANDOM() 
       LIMIT $2`,
      [subjectId, parseInt(limit)]
    );

    // Get subject info
    const subjectResult = await mockPool.query(
      'SELECT id, name, is_premium FROM subjects WHERE id = $1',
      [subjectId]
    );

    if (subjectResult.rows.length === 0) {
      return res.status(404).json({ error: 'Subject not found' });
    }

    res.json({ 
      questions: result.rows.map(q => ({
        id: q.id,
        question_text: q.question_text,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
        difficulty_level: q.difficulty_level
      })),
      subject: {
        id: subjectId,
        is_premium: subjectResult.rows[0].is_premium
      }
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/quiz/submit', async (req, res) => {
  try {
    const { subjectId, answers } = req.body;
    
    if (!subjectId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Subject ID and answers array are required' });
    }

    // Create quiz session
    const sessionResult = await mockPool.query(
      'INSERT INTO user_quiz_sessions (subject_id, total_questions) VALUES ($1, $2) RETURNING id',
      [subjectId, answers.length]
    );

    const sessionId = sessionResult.rows[0].id;
    let correctCount = 0;

    // Process each answer
    for (const answer of answers) {
      const { questionId, userAnswer } = answer;

      // Get correct answer from database
      const questionResult = await mockPool.query(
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
      await mockPool.query(
        'INSERT INTO user_answers (session_id, question_id, user_answer, is_correct) VALUES ($1, $2, $3, $4)',
        [sessionId, questionId, userAnswer, isCorrect]
      );
    }

    // Update session with final score
    await mockPool.query(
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

app.get('/api/quiz/history', (req, res) => {
  res.json({ sessions: [] });
});

app.get('/api/quiz/leaderboard', (req, res) => {
  res.json({ leaderboard: [] });
});

// Serve the main quiz page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    details: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Quiz Game Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🎯 API endpoints: http://localhost:${PORT}/api/`);
  console.log(`🌐 Quiz Game: http://localhost:${PORT}`);
  console.log(`\n📝 Demo credentials:`);
  console.log(`   Email: demo@quiz.com`);
  console.log(`   Password: demo123`);
});

module.exports = app;
