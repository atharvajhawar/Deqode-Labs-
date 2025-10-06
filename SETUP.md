# Deep Finance Research Chatbot - Setup Guide

## Prerequisites

- **Docker & Docker Compose** (for easy setup)
- **Node.js 18+** (if running without Docker)
- **Python 3.11+** (if running without Docker)
- **PostgreSQL 15+** (if running without Docker)
- **Redis 7+** (if running without Docker)

## Quick Start (Recommended)

### 1. Clone and Configure

```bash
git clone <your-repo>
cd deep-finance-research-chatbot

# Copy environment file
cp .env.example .env
```

### 2. Configure API Keys

Edit `.env` file and add your API keys:

```bash
# Required: At least one LLM provider
OPENAI_API_KEY="sk-..."
# OR
ANTHROPIC_API_KEY="sk-ant-..."
# OR
GOOGLE_AI_API_KEY="AI..."

# Required: At least one search provider
TAVILY_API_KEY="tvly-..."
# OR
BRAVE_API_KEY="BSA..."
# OR
SERPER_API_KEY="..."

# Optional: Vector store for long-term memory
PINECONE_API_KEY="..."
PINECONE_ENVIRONMENT="us-west1-gcp"
```

### 3. Start Services

```bash
# Start all services with Docker
docker-compose up -d

# Check services are running
docker-compose ps
```

### 4. Initialize Database

```bash
# Run database migrations
cd backend
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Python Agents**: http://localhost:8000
- **Database Admin**: http://localhost:3001/api (Prisma Studio via `npm run db:studio`)

## Manual Setup (Development)

### Backend Setup

```bash
cd backend
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run start:dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Python Agents Setup

```bash
cd agents
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Database Setup

```bash
# PostgreSQL
createdb financebot

# Redis
redis-server
```

## Testing the System

### Run Demo Script

```bash
npm run demo
```

This will:
1. Create a test user
2. Run the sample query: "Is HDFC Bank undervalued vs peers in last 2 quarters?"
3. Display research results with sources
4. Generate an exportable report

### Manual Testing

1. **Register a user**: POST `/api/auth/register`
2. **Login**: POST `/api/auth/login`
3. **Create thread**: POST `/api/threads`
4. **Start research**: POST to Python agents at `/research`
5. **View results**: Check sources and generated report

## Features Overview

### Core Features ✅
- **Authentication**: Email/password with JWT sessions
- **Multi-service Architecture**: NestJS + Next.js + Python agents
- **Database**: PostgreSQL with Prisma ORM
- **Memory Systems**: Redis for short-term, optional Pinecone for long-term
- **AI Research**: LangGraph workflow with multi-step financial analysis
- **Web Search**: Tavily, Brave, or Serper API integration
- **Streaming Responses**: Real-time AI responses with thinking traces

### Financial Research Capabilities ✅
- **Deep Web Research**: Multi-query search across financial sources
- **Source Deduplication**: Intelligent source ranking and filtering
- **Financial Analysis**: Ratio analysis, peer comparison, trend analysis
- **Cited Reports**: Exportable reports with inline citations
- **Memory Integration**: Learns from previous interactions

### Technical Features ✅
- **Containerized Deployment**: Docker Compose for all services
- **Type Safety**: Full TypeScript across frontend and backend
- **Database Migrations**: Prisma schema with seed data
- **Error Handling**: Comprehensive error handling and logging
- **Rate Limiting**: API throttling and abuse prevention

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/profile` - Get user profile

### Threads & Messages
- `GET /api/threads` - List user threads
- `POST /api/threads` - Create new thread
- `GET /api/threads/:id` - Get thread details
- `POST /api/threads/:id/messages` - Add message to thread

### Research Agents
- `POST /research` - Conduct financial research
- `GET /health` - Check agent service health
- `POST /search` - Web search functionality

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   AI Agents     │
│   (Next.js)     │◄──►│   (NestJS)      │◄──►│   (Python)      │
│   Port 3000     │    │   Port 3001     │    │   Port 8000     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Services      │
                    │                 │
                    │ PostgreSQL:5432 │
                    │ Redis:6379      │
                    │ Pinecone (opt.) │
                    └─────────────────┘
```

## Environment Variables

### Required
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret
- At least one LLM API key (OpenAI/Anthropic/Google)
- At least one search API key (Tavily/Brave/Serper)

### Optional
- `PINECONE_API_KEY` - For vector storage
- `PINECONE_ENVIRONMENT` - Pinecone environment
- `PINECONE_INDEX_NAME` - Pinecone index name

## Troubleshooting

### Common Issues

1. **Services won't start**
   ```bash
   # Check Docker is running
   docker --version

   # Check logs
   docker-compose logs
   ```

2. **Database connection errors**
   ```bash
   # Ensure PostgreSQL is running
   docker-compose ps postgres

   # Check database URL in .env
   echo $DATABASE_URL
   ```

3. **API key errors**
   ```bash
   # Verify API keys are set
   grep -v '^#' .env | grep API_KEY

   # Test API connectivity
   curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models
   ```

4. **Python dependencies**
   ```bash
   # Reinstall Python packages
   cd agents
   pip install -r requirements.txt --force-reinstall
   ```

### Logs and Debugging

```bash
# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f agents
docker-compose logs -f frontend

# Access service containers
docker-compose exec backend bash
docker-compose exec agents bash
```

## Production Deployment

### Security Checklist
- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use environment-specific database URLs
- [ ] Enable HTTPS with proper certificates
- [ ] Configure firewall rules
- [ ] Set up monitoring and logging
- [ ] Configure backup strategies

### Performance Optimization
- [ ] Configure Redis persistence
- [ ] Set up database connection pooling
- [ ] Enable CDN for static assets
- [ ] Configure load balancing
- [ ] Set up caching strategies

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review Docker Compose logs
3. Verify API key configuration
4. Test individual service endpoints

## Next Steps

After setup, you can:
1. Customize the AI research workflow in `agents/research_agent.py`
2. Add new search providers in `agents/search_tools.py`
3. Extend the frontend with additional features
4. Configure vector storage for better memory
5. Add more financial analysis capabilities