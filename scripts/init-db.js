const pool = require('../config/database');

const initDatabase = async () => {
  try {
    console.log('🚀 Initializing database...');

    // Create database if it doesn't exist
    const { Client } = require('pg');
    const client = new Client({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
    });

    await client.connect();
    
    // Check if database exists
    const dbExists = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [process.env.DB_NAME || 'quiz_game']
    );

    if (dbExists.rows.length === 0) {
      console.log('📝 Creating database...');
      await client.query(`CREATE DATABASE ${process.env.DB_NAME || 'quiz_game'}`);
    }
    
    await client.end();

    // Create tables
    console.log('📊 Creating tables...');

    // Create subjects table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        is_premium BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create questions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        question_text TEXT NOT NULL,
        option_a VARCHAR(255) NOT NULL,
        option_b VARCHAR(255) NOT NULL,
        option_c VARCHAR(255) NOT NULL,
        option_d VARCHAR(255) NOT NULL,
        correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
        explanation TEXT,
        difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
        subject_id INTEGER REFERENCES subjects(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_quiz_sessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_quiz_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        subject_id INTEGER REFERENCES subjects(id),
        score INTEGER DEFAULT 0,
        total_questions INTEGER DEFAULT 10,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_answers table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_answers (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES user_quiz_sessions(id),
        question_id INTEGER REFERENCES questions(id),
        user_answer CHAR(1) CHECK (user_answer IN ('A', 'B', 'C', 'D')),
        is_correct BOOLEAN,
        answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Insert default subjects
    console.log('📚 Inserting subjects...');
    const subjects = [
      { name: 'Mathematics', description: 'Math problems and concepts', is_premium: false },
      { name: 'History', description: 'Historical facts and events', is_premium: false },
      { name: 'Science', description: 'Scientific concepts and discoveries', is_premium: false },
      { name: 'Advanced Mathematics', description: 'Advanced math topics', is_premium: true }
    ];

    for (const subject of subjects) {
      await pool.query(
        'INSERT INTO subjects (name, description, is_premium) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [subject.name, subject.description, subject.is_premium]
      );
    }

    // Insert sample questions
    console.log('❓ Inserting questions...');
    const sampleQuestions = [
      {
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

    for (const question of sampleQuestions) {
      await pool.query(
        `INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, 
         correct_answer, explanation, difficulty_level, subject_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT DO NOTHING`,
        [
          question.question_text,
          question.option_a,
          question.option_b,
          question.option_c,
          question.option_d,
          question.correct_answer,
          question.explanation,
          question.difficulty_level,
          question.subject_id
        ]
      );
    }

    console.log('✅ Database initialized successfully!');
    console.log('📊 Sample data inserted.');
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
  } finally {
    await pool.end();
  }
};

initDatabase();





