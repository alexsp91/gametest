const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../env') });

const createDatabase = async () => {
  // First, connect to the default 'postgres' database to create our database
  const adminPool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: 'postgres', // Connect to default database
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  });

  const dbName = process.env.DB_NAME || 'quiz_game';

  try {
    console.log(`Checking if database '${dbName}' exists...`);
    
    // Check if database exists
    const checkResult = await adminPool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );

    if (checkResult.rows.length > 0) {
      console.log(`Database '${dbName}' already exists!`);
    } else {
      console.log(`Creating database '${dbName}'...`);
      // Note: CREATE DATABASE cannot be executed in a transaction
      await adminPool.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database '${dbName}' created successfully!`);
    }

    await adminPool.end();
    
    // Now connect to our database and run initialization
    console.log('\nInitializing database schema and sample data...');
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: dbName,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD,
    });

    // Create tables
    console.log('Creating tables...');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        is_premium BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS question_packs (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        subject_id INTEGER REFERENCES subjects(id),
        is_premium BOOLEAN DEFAULT FALSE,
        price DECIMAL(10,2) DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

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
        question_pack_id INTEGER REFERENCES question_packs(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        question_pack_id INTEGER REFERENCES question_packs(id),
        purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP,
        is_active BOOLEAN DEFAULT TRUE
      )
    `);

    console.log('Tables created successfully!');

    // Insert default subjects
    console.log('Inserting default subjects...');
    const subjects = [
      { name: 'Mathematics', description: 'Math problems and concepts', is_premium: false },
      { name: 'History', description: 'Historical facts and events', is_premium: false },
      { name: 'Science', description: 'Scientific concepts and discoveries', is_premium: false },
      { name: 'Advanced Mathematics', description: 'Advanced math topics', is_premium: true },
      { name: 'World History', description: 'Comprehensive world history', is_premium: true }
    ];

    for (const subject of subjects) {
      await pool.query(
        'INSERT INTO subjects (name, description, is_premium) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
        [subject.name, subject.description, subject.is_premium]
      );
    }

    // Insert sample questions
    console.log('Inserting sample questions...');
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
        question_text: "What is 5 * 3?",
        option_a: "12",
        option_b: "15",
        option_c: "18",
        option_d: "20",
        correct_answer: "B",
        explanation: "Multiplication: 5 * 3 = 15",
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
        question_text: "What is 10 - 7?",
        option_a: "2",
        option_b: "3",
        option_c: "4",
        option_d: "5",
        correct_answer: "B",
        explanation: "Subtraction: 10 - 7 = 3",
        difficulty_level: 1,
        subject_id: 1
      },
      {
        question_text: "What is 8 / 2?",
        option_a: "2",
        option_b: "3",
        option_c: "4",
        option_d: "5",
        correct_answer: "C",
        explanation: "Division: 8 / 2 = 4",
        difficulty_level: 1,
        subject_id: 1
      },
      {
        question_text: "What planet do we live on?",
        option_a: "Mars",
        option_b: "Earth",
        option_c: "Venus",
        option_d: "Jupiter",
        correct_answer: "B",
        explanation: "We live on Earth",
        difficulty_level: 1,
        subject_id: 3
      },
      {
        question_text: "Who painted the Mona Lisa?",
        option_a: "Vincent van Gogh",
        option_b: "Pablo Picasso",
        option_c: "Leonardo da Vinci",
        option_d: "Michelangelo",
        correct_answer: "C",
        explanation: "Leonardo da Vinci painted the Mona Lisa",
        difficulty_level: 2,
        subject_id: 2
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

    console.log('Sample data inserted successfully!');
    console.log('\n✅ Database setup complete!');
    console.log(`Database: ${dbName}`);
    console.log(`Host: ${process.env.DB_HOST || 'localhost'}`);
    console.log(`Port: ${process.env.DB_PORT || 5432}`);
    
    await pool.end();
  } catch (error) {
    console.error('Error setting up database:', error);
    process.exit(1);
  }
};

createDatabase();

