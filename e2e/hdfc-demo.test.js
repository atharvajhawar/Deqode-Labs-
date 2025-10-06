const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const AGENTS_URL = 'http://localhost:8000';

describe('HDFC Bank Research Demo E2E Test', () => {
  let authToken;
  let userId;
  let threadId;

  beforeAll(async () => {
    // Wait for services to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));
  });

  test('Step 1: Register/Login User', async () => {
    const email = `test-${Date.now()}@example.com`;

    // Register
    try {
      const registerResponse = await axios.post(`${BASE_URL}/auth/register`, {
        email,
        password: 'test123',
        name: 'E2E Test User',
      });

      authToken = registerResponse.data.access_token;
      userId = registerResponse.data.user.id;
    } catch (error) {
      // If user exists, login
      const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
        email,
        password: 'test123',
      });

      authToken = loginResponse.data.access_token;
      userId = loginResponse.data.user.id;
    }

    expect(authToken).toBeDefined();
    expect(userId).toBeDefined();
  });

  test('Step 2: Create Research Thread', async () => {
    const response = await axios.post(
      `${BASE_URL}/threads`,
      {
        title: 'HDFC Bank Valuation Analysis',
        description: 'Deep research on HDFC Bank vs peers',
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    threadId = response.data.id;
    expect(threadId).toBeDefined();
    expect(response.data.title).toBe('HDFC Bank Valuation Analysis');
  });

  test('Step 3: Send Research Query', async () => {
    const query = 'Is HDFC Bank undervalued vs peers in last 2 quarters?';

    const response = await axios.post(
      `${AGENTS_URL}/research`,
      {
        thread_id: threadId,
        query,
        user_id: userId,
        stream: false,
      }
    );

    expect(response.data.content).toBeDefined();
    expect(response.data.content.length).toBeGreaterThan(0);
    expect(response.data.sources).toBeDefined();
    expect(Array.isArray(response.data.sources)).toBe(true);
  }, 60000); // 60 second timeout for research

  test('Step 4: Verify Thread Messages', async () => {
    const response = await axios.get(
      `${BASE_URL}/threads/${threadId}/messages`,
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    expect(response.data.messages).toBeDefined();
    expect(response.data.messages.length).toBeGreaterThan(0);
  });

  test('Step 5: Verify Sources', async () => {
    const response = await axios.get(
      `${BASE_URL}/threads/${threadId}/sources`,
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    expect(Array.isArray(response.data)).toBe(true);
  });

  test('Step 6: Generate Report', async () => {
    const response = await axios.post(
      `${BASE_URL}/reports/generate`,
      {
        threadId,
        title: 'HDFC Bank Analysis Report',
        format: 'MARKDOWN',
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );

    expect(response.data.id).toBeDefined();
    expect(response.data.content).toBeDefined();
    expect(response.data.content.length).toBeGreaterThan(0);
  });
});
