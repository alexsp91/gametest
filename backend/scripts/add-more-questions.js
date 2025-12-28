const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'quiz_game',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

const moreQuestions = [
  // Mathematics (subject_id: 1)
  { question_text: "What is 3 × 4?", option_a: "10", option_b: "12", option_c: "14", option_d: "16", correct_answer: "B", explanation: "3 × 4 = 12", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 20 ÷ 4?", option_a: "4", option_b: "5", option_c: "6", option_d: "7", correct_answer: "B", explanation: "20 ÷ 4 = 5", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 7² (7 squared)?", option_a: "42", option_b: "49", option_c: "56", option_d: "63", correct_answer: "B", explanation: "7² = 7 × 7 = 49", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is the square root of 64?", option_a: "6", option_b: "7", option_c: "8", option_d: "9", correct_answer: "C", explanation: "√64 = 8 because 8 × 8 = 64", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is 15 + 27?", option_a: "40", option_b: "41", option_c: "42", option_d: "43", correct_answer: "C", explanation: "15 + 27 = 42", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 100 - 37?", option_a: "61", option_b: "62", option_c: "63", option_d: "64", correct_answer: "C", explanation: "100 - 37 = 63", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 6 × 7?", option_a: "40", option_b: "41", option_c: "42", option_d: "43", correct_answer: "C", explanation: "6 × 7 = 42", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 144 ÷ 12?", option_a: "10", option_b: "11", option_c: "12", option_d: "13", correct_answer: "C", explanation: "144 ÷ 12 = 12", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is the area of a square with side length 5?", option_a: "20", option_b: "25", option_c: "30", option_d: "35", correct_answer: "B", explanation: "Area of square = side² = 5² = 25", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is the perimeter of a rectangle with length 6 and width 4?", option_a: "18", option_b: "20", option_c: "22", option_d: "24", correct_answer: "B", explanation: "Perimeter = 2(length + width) = 2(6 + 4) = 20", difficulty_level: 2, subject_id: 1 },
  
  // History (subject_id: 2)
  { question_text: "In which year did the American Civil War begin?", option_a: "1860", option_b: "1861", option_c: "1862", option_d: "1863", correct_answer: "B", explanation: "The American Civil War began in 1861", difficulty_level: 3, subject_id: 2 },
  { question_text: "Who was the President of the United States during most of World War II?", option_a: "Herbert Hoover", option_b: "Franklin D. Roosevelt", option_c: "Harry S. Truman", option_d: "Dwight D. Eisenhower", correct_answer: "B", explanation: "Franklin D. Roosevelt was president from 1933 to 1945", difficulty_level: 3, subject_id: 2 },
  { question_text: "Which empire was ruled by Julius Caesar?", option_a: "Greek", option_b: "Roman", option_c: "Egyptian", option_d: "Byzantine", correct_answer: "B", explanation: "Julius Caesar was a key figure in the Roman Empire", difficulty_level: 2, subject_id: 2 },
  { question_text: "What year did the Berlin Wall fall?", option_a: "1987", option_b: "1988", option_c: "1989", option_d: "1990", correct_answer: "C", explanation: "The Berlin Wall fell on November 9, 1989", difficulty_level: 3, subject_id: 2 },
  { question_text: "Who was known as the 'Iron Lady'?", option_a: "Indira Gandhi", option_b: "Margaret Thatcher", option_c: "Golda Meir", option_d: "Angela Merkel", correct_answer: "B", explanation: "Margaret Thatcher, British Prime Minister, was called the Iron Lady", difficulty_level: 2, subject_id: 2 },
  { question_text: "In which year did the French Revolution begin?", option_a: "1787", option_b: "1788", option_c: "1789", option_d: "1790", correct_answer: "C", explanation: "The French Revolution began in 1789 with the storming of the Bastille", difficulty_level: 3, subject_id: 2 },
  { question_text: "Which ancient wonder was located in Alexandria?", option_a: "Great Pyramid", option_b: "Hanging Gardens", option_c: "Colossus of Rhodes", option_d: "Lighthouse of Alexandria", correct_answer: "D", explanation: "The Lighthouse of Alexandria was one of the Seven Wonders", difficulty_level: 3, subject_id: 2 },
  { question_text: "Who was the first person to walk on the moon?", option_a: "Buzz Aldrin", option_b: "Neil Armstrong", option_c: "Michael Collins", option_d: "John Glenn", correct_answer: "B", explanation: "Neil Armstrong was the first person to walk on the moon in 1969", difficulty_level: 2, subject_id: 2 },
  { question_text: "Which war was fought between the North and South in the United States?", option_a: "Revolutionary War", option_b: "Civil War", option_c: "World War I", option_d: "World War II", correct_answer: "B", explanation: "The Civil War (1861-1865) was fought between the North and South", difficulty_level: 2, subject_id: 2 },
  { question_text: "What was the name of the ship that brought the Pilgrims to America?", option_a: "Mayflower", option_b: "Santa Maria", option_c: "Endeavour", option_d: "Titanic", correct_answer: "A", explanation: "The Mayflower brought the Pilgrims to Plymouth in 1620", difficulty_level: 2, subject_id: 2 },
  
  // Science (subject_id: 3)
  { question_text: "What is the chemical symbol for gold?", option_a: "Go", option_b: "Gd", option_c: "Au", option_d: "Ag", correct_answer: "C", explanation: "Au comes from the Latin word 'aurum' meaning gold", difficulty_level: 2, subject_id: 3 },
  { question_text: "How many planets are in our solar system?", option_a: "7", option_b: "8", option_c: "9", option_d: "10", correct_answer: "B", explanation: "There are 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune", difficulty_level: 1, subject_id: 3 },
  { question_text: "What gas do plants absorb from the atmosphere?", option_a: "Oxygen", option_b: "Carbon Dioxide", option_c: "Nitrogen", option_d: "Hydrogen", correct_answer: "B", explanation: "Plants absorb CO₂ during photosynthesis", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the hardest natural substance on Earth?", option_a: "Gold", option_b: "Iron", option_c: "Diamond", option_d: "Platinum", correct_answer: "C", explanation: "Diamond is the hardest known natural material", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the speed of light in a vacuum?", option_a: "299,792,458 m/s", option_b: "300,000,000 m/s", option_c: "299,000,000 m/s", option_d: "300,792,458 m/s", correct_answer: "A", explanation: "The speed of light is exactly 299,792,458 meters per second", difficulty_level: 4, subject_id: 3 },
  { question_text: "What is the most abundant gas in Earth's atmosphere?", option_a: "Oxygen", option_b: "Nitrogen", option_c: "Carbon Dioxide", option_d: "Argon", correct_answer: "B", explanation: "Nitrogen makes up about 78% of Earth's atmosphere", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the process by which plants make their food?", option_a: "Respiration", option_b: "Photosynthesis", option_c: "Digestion", option_d: "Fermentation", correct_answer: "B", explanation: "Photosynthesis converts light energy into chemical energy", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the smallest unit of matter?", option_a: "Molecule", option_b: "Atom", option_c: "Proton", option_d: "Electron", correct_answer: "B", explanation: "An atom is the smallest unit of matter that retains chemical properties", difficulty_level: 2, subject_id: 3 },
  { question_text: "What causes the tides on Earth?", option_a: "Wind", option_b: "Gravity of the Moon", option_c: "Ocean currents", option_d: "Earth's rotation", correct_answer: "B", explanation: "The Moon's gravity pulls on Earth's oceans, causing tides", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the chemical symbol for sodium?", option_a: "So", option_b: "Sd", option_c: "Na", option_d: "Sa", correct_answer: "C", explanation: "Na comes from the Latin word 'natrium'", difficulty_level: 2, subject_id: 3 },
  { question_text: "Which planet is known as the Red Planet?", option_a: "Venus", option_b: "Mars", option_c: "Jupiter", option_d: "Saturn", correct_answer: "B", explanation: "Mars appears red due to iron oxide on its surface", difficulty_level: 1, subject_id: 3 },
  { question_text: "What is the largest organ in the human body?", option_a: "Liver", option_b: "Lungs", option_c: "Skin", option_d: "Intestines", correct_answer: "C", explanation: "The skin is the largest organ by surface area", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the freezing point of water in Celsius?", option_a: "-1°C", option_b: "0°C", option_c: "1°C", option_d: "32°C", correct_answer: "B", explanation: "Water freezes at 0°C (32°F)", difficulty_level: 1, subject_id: 3 },
  { question_text: "What is the main component of the Sun?", option_a: "Oxygen", option_b: "Helium", option_c: "Hydrogen", option_d: "Carbon", correct_answer: "C", explanation: "The Sun is mostly hydrogen (about 73%)", difficulty_level: 2, subject_id: 3 },
  { question_text: "How many bones are in an adult human body?", option_a: "196", option_b: "206", option_c: "216", option_d: "226", correct_answer: "B", explanation: "Adults have 206 bones (babies have more that fuse together)", difficulty_level: 2, subject_id: 3 },
  
  // Geography/General Knowledge
  { question_text: "What is the capital of France?", option_a: "London", option_b: "Berlin", option_c: "Paris", option_d: "Madrid", correct_answer: "C", explanation: "Paris is the capital and largest city of France", difficulty_level: 1, subject_id: 2 },
  { question_text: "Which ocean is the largest?", option_a: "Atlantic", option_b: "Indian", option_c: "Arctic", option_d: "Pacific", correct_answer: "D", explanation: "The Pacific Ocean is the largest, covering about 30% of Earth's surface", difficulty_level: 1, subject_id: 2 },
  { question_text: "What is the longest river in the world?", option_a: "Amazon", option_b: "Nile", option_c: "Mississippi", option_d: "Yangtze", correct_answer: "B", explanation: "The Nile River is approximately 4,135 miles long", difficulty_level: 2, subject_id: 2 },
  { question_text: "Which continent is the largest?", option_a: "Africa", option_b: "Asia", option_c: "North America", option_d: "Europe", correct_answer: "B", explanation: "Asia is the largest continent by both area and population", difficulty_level: 1, subject_id: 2 },
  { question_text: "What is the smallest country in the world?", option_a: "Monaco", option_b: "Vatican City", option_c: "San Marino", option_d: "Liechtenstein", correct_answer: "B", explanation: "Vatican City is only 0.17 square miles", difficulty_level: 2, subject_id: 2 },
  
  // Literature/General
  { question_text: "Who wrote 'Romeo and Juliet'?", option_a: "Charles Dickens", option_b: "William Shakespeare", option_c: "Jane Austen", option_d: "Mark Twain", correct_answer: "B", explanation: "William Shakespeare wrote Romeo and Juliet in the late 1500s", difficulty_level: 2, subject_id: 2 },
  { question_text: "In which book does Harry Potter attend school?", option_a: "Hogwarts School of Witchcraft and Wizardry", option_b: "Beauxbatons", option_c: "Durmstrang", option_d: "Ilvermorny", correct_answer: "A", explanation: "Harry attends Hogwarts School of Witchcraft and Wizardry", difficulty_level: 1, subject_id: 2 },
  
  // More Math
  { question_text: "What is 9 × 9?", option_a: "79", option_b: "80", option_c: "81", option_d: "82", correct_answer: "C", explanation: "9 × 9 = 81", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is 50% of 200?", option_a: "90", option_b: "100", option_c: "110", option_d: "120", correct_answer: "B", explanation: "50% of 200 = 0.5 × 200 = 100", difficulty_level: 1, subject_id: 1 },
  { question_text: "What is the value of π (pi) rounded to two decimal places?", option_a: "3.12", option_b: "3.14", option_c: "3.16", option_d: "3.18", correct_answer: "B", explanation: "π ≈ 3.14159, which rounds to 3.14", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is 25% of 80?", option_a: "18", option_b: "20", option_c: "22", option_d: "24", correct_answer: "B", explanation: "25% of 80 = 0.25 × 80 = 20", difficulty_level: 2, subject_id: 1 },
  { question_text: "What is the sum of angles in a triangle?", option_a: "90°", option_b: "180°", option_c: "270°", option_d: "360°", correct_answer: "B", explanation: "The sum of angles in any triangle is always 180°", difficulty_level: 2, subject_id: 1 },
  
  // More Science
  { question_text: "What is the closest star to Earth?", option_a: "Proxima Centauri", option_b: "The Sun", option_c: "Alpha Centauri", option_d: "Sirius", correct_answer: "B", explanation: "The Sun is the closest star to Earth, about 93 million miles away", difficulty_level: 1, subject_id: 3 },
  { question_text: "How many hearts does an octopus have?", option_a: "1", option_b: "2", option_c: "3", option_d: "4", correct_answer: "C", explanation: "Octopuses have three hearts: two pump blood to the gills, one pumps to the body", difficulty_level: 3, subject_id: 3 },
  { question_text: "What is the study of weather called?", option_a: "Geology", option_b: "Meteorology", option_c: "Biology", option_d: "Astronomy", correct_answer: "B", explanation: "Meteorology is the study of weather and atmospheric conditions", difficulty_level: 2, subject_id: 3 },
  { question_text: "What is the closest planet to the Sun?", option_a: "Venus", option_b: "Earth", option_c: "Mercury", option_d: "Mars", correct_answer: "C", explanation: "Mercury is the closest planet to the Sun", difficulty_level: 1, subject_id: 3 },
  { question_text: "What gas do humans breathe in?", option_a: "Carbon Dioxide", option_b: "Nitrogen", option_c: "Oxygen", option_d: "Helium", correct_answer: "C", explanation: "Humans breathe in oxygen and breathe out carbon dioxide", difficulty_level: 1, subject_id: 3 },
  
  // More History
  { question_text: "Which war was fought between 1914 and 1918?", option_a: "World War I", option_b: "World War II", option_c: "Korean War", option_d: "Vietnam War", correct_answer: "A", explanation: "World War I was fought from 1914 to 1918", difficulty_level: 2, subject_id: 2 },
  { question_text: "Who invented the telephone?", option_a: "Thomas Edison", option_b: "Alexander Graham Bell", option_c: "Nikola Tesla", option_d: "Guglielmo Marconi", correct_answer: "B", explanation: "Alexander Graham Bell patented the telephone in 1876", difficulty_level: 2, subject_id: 2 },
  { question_text: "What year did the Titanic sink?", option_a: "1910", option_b: "1911", option_c: "1912", option_d: "1913", correct_answer: "C", explanation: "The Titanic sank on April 15, 1912", difficulty_level: 2, subject_id: 2 },
];

async function addQuestions() {
  try {
    console.log('Adding more questions to the database...\n');
    
    for (const question of moreQuestions) {
      await pool.query(
        `INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, 
         correct_answer, explanation, difficulty_level, subject_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
         ON CONFLICT DO NOTHING`,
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
    
    const countResult = await pool.query('SELECT COUNT(*) as count FROM questions');
    console.log(`✅ Successfully added questions!`);
    console.log(`📊 Total questions in database: ${countResult.rows[0].count}\n`);
    
    await pool.end();
  } catch (error) {
    console.error('Error adding questions:', error);
    process.exit(1);
  }
}

addQuestions();




