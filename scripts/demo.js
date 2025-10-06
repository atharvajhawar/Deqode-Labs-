#!/usr/bin/env node

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';
const AGENTS_URL = 'http://localhost:8000';

async function runDemo() {
  console.log('🎯 Running Deep Finance Research Chatbot Demo\n');
  console.log('Demo Query: "Is HDFC Bank undervalued vs peers in last 2 quarters?"\n');

  try {
    // Register/Login user
    console.log('👤 Creating demo user...');
    const authResponse = await axios.post(`${BASE_URL}/auth/register`, {
      email: 'demo@example.com',
      password: 'demo123',
      name: 'Demo User'
    }).catch(async () => {
      // If user exists, login instead
      return axios.post(`${BASE_URL}/auth/login`, {
        email: 'demo@example.com',
        password: 'demo123'
      });
    });

    const token = authResponse.data.access_token;
    const headers = { Authorization: `Bearer ${token}` };

    console.log('✅ User authenticated\n');

    // Create research thread
    console.log('💬 Creating research thread...');
    const threadResponse = await axios.post(`${BASE_URL}/threads`, {
      title: 'HDFC Bank Valuation Analysis',
      description: 'Deep research on HDFC Bank valuation vs peers'
    }, { headers });

    const threadId = threadResponse.data.id;
    console.log(`✅ Thread created: ${threadId}\n`);

    // Start research query
    console.log('🔍 Starting deep research...');
    const query = 'Is HDFC Bank undervalued vs peers in last 2 quarters?';

    const researchResponse = await axios.post(`${AGENTS_URL}/research`, {
      thread_id: threadId,
      query: query,
      user_id: authResponse.data.user.id
    });

    console.log('✅ Research initiated\n');
    console.log('📊 Research Results:');
    console.log('='.repeat(50));
    console.log(researchResponse.data.content);
    console.log('='.repeat(50));

    // Show sources
    if (researchResponse.data.sources && researchResponse.data.sources.length > 0) {
      console.log('\n📚 Sources:');
      researchResponse.data.sources.forEach((source, index) => {
        console.log(`${index + 1}. ${source.title}`);
        console.log(`   ${source.url}`);
        console.log(`   ${source.snippet}\n`);
      });
    }

    // Generate report
    console.log('📄 Generating exportable report...');
    const reportResponse = await axios.post(`${BASE_URL}/reports`, {
      threadId: threadId,
      title: 'HDFC Bank Valuation Analysis Report',
      format: 'MARKDOWN'
    }, { headers });

    console.log('✅ Report generated successfully!');
    console.log(`📥 Report ID: ${reportResponse.data.id}\n`);

    console.log('🎉 Demo completed successfully!');
    console.log('\n💡 Try the web interface at http://localhost:3000');

  } catch (error) {
    console.error('❌ Demo failed:', error.response?.data || error.message);
    console.log('\n🔧 Make sure all services are running:');
    console.log('   npm run dev');
  }
}

runDemo();