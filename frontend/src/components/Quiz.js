import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const Quiz = () => {
  const navigate = useNavigate();
  const { isGuest } = useAuth();
  
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [answered, setAnswered] = useState(false);
  const timerRef = useRef(null);

  const fetchQuestions = useCallback(async () => {
    try {
      const response = await axios.get(`/api/quiz/questions?limit=10`);
      setQuestions(response.data.questions);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching questions:', error);
      if (error.response?.status === 403) {
        setError('Premium subscription required');
      } else if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load questions');
      }
      setLoading(false);
    }
  }, [navigate]);

  const submitQuiz = useCallback(async (finalAnswers) => {
    try {
      const response = await axios.post('/api/quiz/submit', {
        answers: finalAnswers
      });
      
      navigate(`/results/${response.data.sessionId}`);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      setQuizCompleted(true);
    }
  }, [navigate]);

  const handleAnswerSubmit = useCallback((answer) => {
    if (showResult || questions.length === 0) return;
    
    const currentQuestion = questions[currentQuestionIndex];
    const correct = answer === currentQuestion.correct_answer;
    
    setShowResult(true);
    setIsCorrect(correct);
    
    if (correct) {
      setScore(prev => prev + 1);
    }
    
    const newAnswer = {
      questionId: currentQuestion.id,
      userAnswer: answer,
      isCorrect: correct
    };
    
    setAnswers(prev => {
      const newAnswers = [...prev, newAnswer];
      
      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(prevIdx => prevIdx + 1);
          setShowResult(false);
          setTimeLeft(30);
          setAnswered(false);
        } else {
          if (isGuest) {
            setQuizCompleted(true);
          } else {
            submitQuiz(newAnswers);
          }
        }
      }, 2000);
      
      return newAnswers;
    });
  }, [showResult, questions, currentQuestionIndex, isGuest, submitQuiz]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    if (questions.length === 0) return;
    
    if (timeLeft > 0 && !showResult && !answered && !quizCompleted) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    } else if (timeLeft === 0 && !showResult && !answered && questions.length > 0) {
      handleAnswerSubmit('');
    }
  }, [timeLeft, showResult, answered, quizCompleted, questions.length, handleAnswerSubmit]);

  const handleAnswerClick = (answer) => {
    if (showResult || answered) return;
    setAnswered(true);
    handleAnswerSubmit(answer);
  };

  const getOptionClass = (option) => {
    if (!showResult || questions.length === 0) {
      return 'option-button';
    }
    
    const currentQuestion = questions[currentQuestionIndex];
    if (option === currentQuestion.correct_answer) {
      return 'option-button correct';
    }
    const lastAnswer = answers[answers.length - 1];
    if (lastAnswer && option === lastAnswer.userAnswer && option !== currentQuestion.correct_answer) {
      return 'option-button incorrect';
    }
    return 'option-button';
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader">
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
          <div className="loader-ring"></div>
        </div>
        <p>Loading quiz...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">
            {error}
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-info">
            No questions available.
          </div>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    const getScoreMessage = (percentage) => {
      if (percentage >= 90) return "Outstanding! 🌟";
      if (percentage >= 80) return "Excellent! 🎉";
      if (percentage >= 70) return "Good job! 👍";
      if (percentage >= 60) return "Not bad! 😊";
      return "Keep practicing! 💪";
    };
    const getScoreColor = (percentage) => {
      if (percentage >= 80) return "#10b981";
      if (percentage >= 60) return "#f59e0b";
      return "#ef4444";
    };

    return (
      <div className="results-container">
        <div className="results-card">
          <h1 className="results-title">Quiz Complete!</h1>
          
          <div 
            className="score-display"
            style={{ color: getScoreColor(percentage) }}
          >
            {score}/{questions.length}
          </div>
          
          <div 
            className="score-percentage"
            style={{ color: getScoreColor(percentage) }}
          >
            {percentage}%
          </div>
          
          <div className="score-message">
            {getScoreMessage(percentage)}
          </div>
          
          {isGuest && (
            <div className="guest-banner">
              <span>👤</span>
              <div>
                <strong>Playing as Guest</strong>
                <p>Your results were not saved. Register to track your progress!</p>
              </div>
              <button 
                onClick={() => navigate('/register')} 
                className="btn btn-primary"
              >
                Register
              </button>
            </div>
          )}
          
          <div className="results-actions">
            <button 
              onClick={() => navigate('/dashboard')} 
              className="btn btn-secondary"
            >
              Dashboard
            </button>
            <button 
              onClick={() => {
                setCurrentQuestionIndex(0);
                setAnswers([]);
                setShowResult(false);
                setScore(0);
                setQuizCompleted(false);
                setTimeLeft(30);
                setAnswered(false);
                fetchQuestions();
              }} 
              className="btn btn-primary"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div className="quiz-progress">
          <span className="question-counter">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        <div className="quiz-meta">
          <div className="quiz-score">
            <span className="score-label">Score</span>
            <span className="score-value">{score}</span>
          </div>
          <div className="quiz-timer">
            <span className={`timer-icon ${timeLeft <= 10 ? 'timer-warning' : ''}`}>⏰</span>
            <span className={`timer-value ${timeLeft <= 10 ? 'timer-warning' : ''}`}>{timeLeft}s</span>
          </div>
        </div>
      </div>

      <div className="question-card">
        <h2 className="question-text">{currentQuestion.question_text}</h2>
        
        <div className="options-grid">
          {['A', 'B', 'C', 'D'].map((option) => (
            <button
              key={option}
              className={getOptionClass(option)}
              onClick={() => handleAnswerClick(option)}
              disabled={showResult || answered}
            >
              <span className="option-letter">{option}.</span>
              <span className="option-text">{currentQuestion[`option_${option.toLowerCase()}`]}</span>
            </button>
          ))}
        </div>

        {showResult && (
          <div className={`result-feedback ${isCorrect ? 'result-correct' : 'result-incorrect'}`}>
            <div className="result-icon">
              {isCorrect ? '✅' : '❌'}
            </div>
            <div className="result-message">
              {isCorrect ? 'Correct!' : 'Incorrect!'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;



