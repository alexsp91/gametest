const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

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
app.get('/api/quiz/subjects', (req, res) => {
  res.json({ subjects: mockSubjects });
});

app.get('/api/quiz/questions', (req, res) => {
  const { subjectId, limit = 10 } = req.query;
  
  if (!subjectId) {
    return res.status(400).json({ error: 'Subject ID is required' });
  }

  const subjectQuestions = mockQuestions.filter(q => q.subject_id == subjectId);
  const questions = subjectQuestions.slice(0, parseInt(limit));

  res.json({ 
    questions: questions.map(q => ({
      id: q.id,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_answer: q.correct_answer,
      difficulty_level: q.difficulty_level
    })),
    subject: {
      id: subjectId,
      is_premium: false
    }
  });
});

app.post('/api/quiz/submit', (req, res) => {
  const { subjectId, answers } = req.body;
  
  if (!subjectId || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Subject ID and answers array are required' });
  }

  let correctCount = 0;
  const questionMap = new Map(mockQuestions.map(q => [q.id, q]));

  answers.forEach(answer => {
    const question = questionMap.get(answer.questionId);
    if (question && answer.userAnswer === question.correct_answer) {
      correctCount++;
    }
  });

  const sessionId = Math.floor(Math.random() * 10000);
  
  res.json({
    sessionId,
    score: correctCount,
    totalQuestions: answers.length,
    percentage: Math.round((correctCount / answers.length) * 100)
  });
});

app.get('/api/quiz/history', (req, res) => {
  res.json({ sessions: [] });
});

app.get('/api/quiz/leaderboard', (req, res) => {
  res.json({ leaderboard: [] });
});

// 404 handler
app.use('*', (req, res) => {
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
  console.log(`🚀 Quiz Game Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🎯 API endpoints: http://localhost:${PORT}/api/`);
  console.log(`\n📝 Demo credentials:`);
  console.log(`   Email: demo@quiz.com`);
  console.log(`   Password: demo123`);
});

module.exports = app;
