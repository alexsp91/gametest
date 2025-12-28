const pool = require('../config/database');

async function verifyQuestions() {
  try {
    // Count total questions
    const countResult = await pool.query('SELECT COUNT(*) as count FROM questions');
    console.log(`\n✅ Total questions in PostgreSQL: ${countResult.rows[0].count}\n`);

    // Get sample questions
    const sampleResult = await pool.query(`
      SELECT q.question_text, s.name as subject_name 
      FROM questions q 
      JOIN subjects s ON q.subject_id = s.id 
      ORDER BY RANDOM() 
      LIMIT 5
    `);

    console.log('Sample questions from PostgreSQL database:');
    console.log('─────────────────────────────────────────');
    sampleResult.rows.forEach((q, i) => {
      console.log(`${i + 1}. ${q.question_text}`);
      console.log(`   Subject: ${q.subject_name}\n`);
    });

    // Count by subject
    const subjectCountResult = await pool.query(`
      SELECT s.name, COUNT(q.id) as count 
      FROM subjects s 
      LEFT JOIN questions q ON s.id = q.subject_id 
      GROUP BY s.id, s.name 
      ORDER BY count DESC
    `);

    console.log('Questions by subject:');
    console.log('─────────────────────────────────────────');
    subjectCountResult.rows.forEach(row => {
      console.log(`  ${row.name}: ${row.count} questions`);
    });

    await pool.end();
    console.log('\n✅ Questions are stored in PostgreSQL, not in JS files!\n');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

verifyQuestions();




