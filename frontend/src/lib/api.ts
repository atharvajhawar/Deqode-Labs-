import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const AGENTS_URL = process.env.NEXT_PUBLIC_AGENTS_URL || 'http://localhost:8000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (name: string, email: string, password: string) => {
    const response = await apiClient.post('/auth/register', { name, email, password });
    return response.data;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
};

// Threads API
export const threadsAPI = {
  create: async (title: string, description?: string) => {
    const response = await apiClient.post('/threads', { title, description });
    return response.data;
  },

  list: async (limit = 50, offset = 0) => {
    const response = await apiClient.get('/threads', { params: { limit, offset } });
    return response.data;
  },

  get: async (id: string) => {
    const response = await apiClient.get(`/threads/${id}`);
    return response.data;
  },

  update: async (id: string, title: string, description?: string) => {
    const response = await apiClient.put(`/threads/${id}`, { title, description });
    return response.data;
  },

  delete: async (id: string) => {
    const response = await apiClient.delete(`/threads/${id}`);
    return response.data;
  },

  getMessages: async (id: string, limit = 100, offset = 0) => {
    const response = await apiClient.get(`/threads/${id}/messages`, {
      params: { limit, offset },
    });
    return response.data;
  },

  getSources: async (id: string) => {
    const response = await apiClient.get(`/threads/${id}/sources`);
    return response.data;
  },
};

// Messages API
export const messagesAPI = {
  create: async (threadId: string, content: string, stream = false) => {
    const response = await apiClient.post('/messages', {
      threadId,
      content,
      stream,
    });
    return response.data;
  },

  streamMessage: (threadId: string, content: string, onMessage: (event: any) => void) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    const eventSource = new EventSource(
      `${API_URL}/messages/stream?threadId=${threadId}&content=${encodeURIComponent(
        content
      )}&token=${token}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);

        if (data.type === 'complete') {
          eventSource.close();
        }
      } catch (e) {
        console.error('Error parsing message:', e);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return eventSource;
  },

  list: async (threadId: string) => {
    const response = await apiClient.get(`/messages/thread/${threadId}`);
    return response.data;
  },
};

// Sources API
export const sourcesAPI = {
  list: async (threadId: string) => {
    const response = await apiClient.get(`/sources/thread/${threadId}`);
    return response.data;
  },

  getDedup: async (threadId: string) => {
    const response = await apiClient.get(`/sources/thread/${threadId}/deduplicated`);
    return response.data;
  },
};

// Reports API
export const reportsAPI = {
  generate: async (threadId: string, title: string, format = 'MARKDOWN') => {
    const response = await apiClient.post('/reports/generate', {
      threadId,
      title,
      format,
    });
    return response.data;
  },

  list: async (threadId: string) => {
    const response = await apiClient.get(`/reports/thread/${threadId}`);
    return response.data;
  },

  download: async (id: string) => {
    const response = await apiClient.get(`/reports/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

// Agents API (direct to Python service)
export const agentsAPI = {
  research: async (threadId: string, query: string, userId: string, stream = false) => {
    const response = await axios.post(`${AGENTS_URL}/research`, {
      thread_id: threadId,
      query,
      user_id: userId,
      stream,
    });
    return response.data;
  },

  healthCheck: async () => {
    const response = await axios.get(`${AGENTS_URL}/health`);
    return response.data;
  },
};

export default apiClient;
