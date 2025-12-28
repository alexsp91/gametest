-- Initialize database schema and sample data
-- This file is automatically executed when PostgreSQL container starts

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_premium BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create question_packs table for monetization
CREATE TABLE IF NOT EXISTS question_packs (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    subject_id INTEGER REFERENCES subjects(id),
    is_premium BOOLEAN DEFAULT FALSE,
    price DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create questions table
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
);

-- Create user_quiz_sessions table
CREATE TABLE IF NOT EXISTS user_quiz_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    subject_id INTEGER REFERENCES subjects(id),
    score INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 10,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_answers table
CREATE TABLE IF NOT EXISTS user_answers (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES user_quiz_sessions(id),
    question_id INTEGER REFERENCES questions(id),
    user_answer CHAR(1) CHECK (user_answer IN ('A', 'B', 'C', 'D')),
    is_correct BOOLEAN,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_subscriptions table for premium access
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    question_pack_id INTEGER REFERENCES question_packs(id),
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Insert default subjects
INSERT INTO subjects (name, description, is_premium) VALUES
('Mathematics', 'Math problems and concepts', FALSE),
('History', 'Historical facts and events', FALSE),
('Science', 'Scientific concepts and discoveries', FALSE),
('Advanced Mathematics', 'Advanced math topics', TRUE),
('World History', 'Comprehensive world history', TRUE)
ON CONFLICT DO NOTHING;

-- Insert sample questions
INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty_level, subject_id) VALUES
('What is 2 + 2?', '3', '4', '5', '6', 'B', 'Basic addition: 2 + 2 = 4', 1, 1),
('Who was the first President of the United States?', 'Thomas Jefferson', 'George Washington', 'John Adams', 'Benjamin Franklin', 'B', 'George Washington was the first President of the United States (1789-1797)', 2, 2),
('What is the chemical symbol for water?', 'H2O', 'CO2', 'NaCl', 'O2', 'A', 'Water is composed of two hydrogen atoms and one oxygen atom: H2O', 1, 3),
('What is the derivative of x²?', 'x', '2x', 'x²', '2x²', 'B', 'Using the power rule: d/dx(x²) = 2x', 4, 1),
('In which year did World War II end?', '1944', '1945', '1946', '1947', 'B', 'World War II ended in 1945 with the surrender of Japan', 2, 2),
('What is the capital of France?', 'London', 'Berlin', 'Paris', 'Madrid', 'C', 'Paris is the capital and largest city of France', 1, 2),
('What is the speed of light?', '300,000 km/s', '299,792,458 m/s', '186,000 miles/s', 'All of the above', 'D', 'The speed of light is approximately 299,792,458 meters per second', 3, 3),
('What is 15 × 8?', '100', '120', '140', '160', 'B', '15 × 8 = 120', 2, 1),
('Who painted the Mona Lisa?', 'Vincent van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo', 'C', 'Leonardo da Vinci painted the Mona Lisa between 1503-1519', 2, 2),
('What is the largest planet in our solar system?', 'Earth', 'Saturn', 'Jupiter', 'Neptune', 'C', 'Jupiter is the largest planet in our solar system', 1, 3)
ON CONFLICT DO NOTHING;





