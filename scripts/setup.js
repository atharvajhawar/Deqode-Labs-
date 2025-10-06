#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Deep Finance Research Chatbot...\n');

// Check if .env exists
if (!fs.existsSync('.env')) {
  console.log('📋 Creating .env file from .env.example...');
  fs.copyFileSync('.env.example', '.env');
  console.log('✅ .env file created\n');

  console.log('⚠️  IMPORTANT: Please edit .env file and add your API keys:');
  console.log('   - At least one LLM provider (OpenAI, Anthropic, or Google)');
  console.log('   - At least one search provider (Tavily, Brave, or Serper)');
  console.log('   - Optionally: Pinecone for vector storage\n');
} else {
  console.log('✅ .env file already exists\n');
}

console.log('🔧 Installing dependencies...\n');

// Install backend dependencies
try {
  console.log('📦 Installing backend dependencies...');
  process.chdir('backend');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed\n');
  process.chdir('..');
} catch (error) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

// Install frontend dependencies
try {
  console.log('📦 Installing frontend dependencies...');
  process.chdir('frontend');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Frontend dependencies installed\n');
  process.chdir('..');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

// Install Python dependencies
try {
  console.log('🐍 Installing Python dependencies...');
  process.chdir('agents');
  execSync('pip install -r requirements.txt', { stdio: 'inherit' });
  console.log('✅ Python dependencies installed\n');
  process.chdir('..');
} catch (error) {
  console.error('❌ Failed to install Python dependencies');
  process.exit(1);
}

console.log('🎉 Setup complete!\n');
console.log('📚 Next steps:');
console.log('1. Edit .env file with your API keys');
console.log('2. Start the services: npm run dev');
console.log('3. Initialize database: npm run db:migrate');
console.log('4. Run demo: npm run demo\n');
console.log('🌐 The app will be available at:');
console.log('   Frontend: http://localhost:3000');
console.log('   Backend:  http://localhost:3001');
console.log('   Agents:   http://localhost:8000');