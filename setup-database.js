const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🗄️  PostgreSQL Database Setup for Quiz Game');
console.log('==========================================\n');

rl.question('Enter your PostgreSQL password: ', (password) => {
  rl.question('Enter database name (default: quiz_game): ', (dbName) => {
    rl.question('Enter database user (default: postgres): ', (user) => {
      rl.question('Enter database host (default: localhost): ', (host) => {
        rl.question('Enter database port (default: 5432): ', (port) => {
          
          // Create .env file
          const envContent = `# Database Configuration
DB_HOST=${host || 'localhost'}
DB_PORT=${port || '5432'}
DB_NAME=${dbName || 'quiz_game'}
DB_USER=${user || 'postgres'}
DB_PASSWORD=${password}

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-for-development
`;

          fs.writeFileSync('.env', envContent);
          console.log('\n✅ Environment file created (.env)');
          
          console.log('\n📋 Next steps:');
          console.log('1. Make sure PostgreSQL is running');
          console.log('2. Run: node scripts/init-db.js');
          console.log('3. Run: node server.js');
          console.log('\n🎯 Your quiz game will be available at: http://localhost:5000');
          
          rl.close();
        });
      });
    });
  });
});





