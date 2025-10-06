# Deep Finance Research Chatbot

A sophisticated multi-service application that conducts deep financial research using AI agents, provides streaming responses, and generates cited reports.

## 🎥 Demo Video

**[Watch the Demo on YouTube](#)** *(Upload your demo video and add the link here)*

## Architecture

- **Frontend**: Next.js (React 18) with Material-UI
- **Backend**: NestJS (Node.js/TypeScript) for API, auth, and session management
- **AI Agents**: Python service using LangGraph for research orchestration
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Memory**: Redis for short-term memory and streaming
- **Vector Store**: Pinecone (optional) for long-term semantic memory

## ✨ Features

### Core Features (Implemented)
- ✅ **Authentication**: Email/password with JWT sessions and secure session management
- ✅ **Streaming Chat**: Real-time token-level streaming with thinking traces
- ✅ **Thread Management**: Create, manage, and persist 100+ messages per thread
- ✅ **Deep Research**: Multi-step agent workflow (search → analyze → synthesize → cite)
- ✅ **Source Deduplication**: Automatic URL normalization and duplicate removal
- ✅ **Source Panel**: Clickable links with titles, domains, and snippets
- ✅ **Report Export**: Downloadable Markdown/HTML reports with inline citations
- ✅ **Smart Memory**:
  - Short-term: Redis-based working memory per thread
  - Long-term: Database storage for episodic and semantic memory
- ✅ **Full Test Coverage**: Unit tests (Jest, pytest) and E2E test suite

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)
- API Keys (at least one LLM and one search provider)

### 1. Clone and Configure

```bash
# Clone repository
git clone <your-repo-url>
cd deqode

# Copy environment template
cp .env.example .env
```

### 2. Add API Keys

Edit `.env` and add your keys:

```bash
# Required: Choose at least ONE LLM provider
OPENAI_API_KEY="sk-..."              # Recommended
# OR
ANTHROPIC_API_KEY="sk-ant-..."
# OR
GOOGLE_AI_API_KEY="AI..."

# Required: Choose at least ONE search provider
TAVILY_API_KEY="tvly-..."            # Recommended
# OR
BRAVE_API_KEY="BSA..."
# OR
SERPER_API_KEY="..."

# Optional: Vector store for enhanced memory
PINECONE_API_KEY="..."
PINECONE_ENVIRONMENT="us-west1-gcp"
PINECONE_INDEX_NAME="finance-research"
```

### 3. Start All Services

```bash
# Start with Docker Compose
docker-compose up -d

# Wait for services to start (30-60 seconds)
```

### 4. Initialize Database

```bash
cd backend
npm install
npm run db:generate      # Generate Prisma client
npm run db:migrate       # Create database tables
npm run db:seed          # Seed with test data
cd ..
```

### 5. Access the Application

- **Frontend (Web UI)**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Python Agents API**: http://localhost:8000
- **API Documentation**: http://localhost:3001/api (Swagger)

### 6. Run Demo Script

```bash
# Automated demo of HDFC Bank research query
npm run demo
```

## 📖 Usage

### Web Interface

1. **Register/Login** at http://localhost:3000
2. **Create a Thread** - Click "New Thread" in the sidebar
3. **Ask a Question** - Example: "Is HDFC Bank undervalued vs peers in last 2 quarters?"
4. **Watch Streaming** - See real-time thinking traces and answer generation
5. **View Sources** - Check the right panel for deduplicated sources
6. **Export Report** - Click "Export Report" to download Markdown or HTML

### API Usage

```bash
# Create a thread
curl -X POST http://localhost:3001/threads \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "My Research", "description": "Financial analysis"}'

# Send a message (non-streaming)
curl -X POST http://localhost:3001/messages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"threadId": "THREAD_ID", "content": "Your question here"}'

# Generate report
curl -X POST http://localhost:3001/reports/generate \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"threadId": "THREAD_ID", "title": "Report Title", "format": "MARKDOWN"}'
```

## 🧪 Testing

### Run All Tests

```bash
# Backend unit tests
cd backend
npm test

# Python agent tests
cd ../agents
python -m pytest

# E2E tests (requires running services)
cd ../e2e
npm install
npm test
```

### Test Coverage

- **Backend**: Controllers, services, guards, and DTOs
- **Python Agents**: Research workflow, search tools, memory manager
- **E2E**: Full HDFC Bank demo flow with authentication, thread creation, research, and report generation

## 📁 Project Structure

```
deqode/
├── frontend/                 # Next.js React frontend
│   ├── src/
│   │   ├── app/             # Next.js app router pages
│   │   │   ├── auth/        # Login/register pages
│   │   │   ├── chat/        # Main chat interface
│   │   │   └── page.tsx     # Landing page
│   │   ├── components/      # React components
│   │   │   └── chat/        # Chat UI components
│   │   └── lib/             # API client, utilities
│   └── package.json
├── backend/                  # NestJS backend
│   ├── src/
│   │   ├── auth/            # Authentication module
│   │   ├── threads/         # Thread management
│   │   ├── messages/        # Message handling + SSE
│   │   ├── sources/         # Source management
│   │   ├── reports/         # Report generation
│   │   ├── memory/          # Memory management
│   │   └── common/          # Prisma, Redis services
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.ts          # Seed data
│   └── package.json
├── agents/                   # Python AI agents
│   ├── main.py              # FastAPI service
│   ├── research_agent.py    # LangGraph research workflow
│   ├── search_tools.py      # Web search integration
│   ├── memory_manager.py    # Memory management
│   └── requirements.txt
├── e2e/                      # End-to-end tests
│   ├── hdfc-demo.test.js    # HDFC Bank demo test
│   └── package.json
├── docker-compose.yml        # Docker orchestration
├── .env.example              # Environment template
└── README.md                 # This file
```

## 🔧 Development

### Run Services Individually

```bash
# Frontend
cd frontend
npm install
npm run dev                   # http://localhost:3000

# Backend
cd backend
npm install
npm run start:dev             # http://localhost:3001

# Python Agents
cd agents
pip install -r requirements.txt
uvicorn main:app --reload    # http://localhost:8000
```

### Database Management

```bash
cd backend

# Create new migration
npm run db:migrate

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npm run db:studio
```

## 🎯 Demo Query

**Query**: "Is HDFC Bank undervalued vs peers in last 2 quarters?"

**Expected Output**:
- Multi-step research with 10-15 sources
- Financial analysis with metrics (P/E, ROE, etc.)
- Peer comparison data
- Cited report with inline references
- 3-5 minute research time

## 📝 Submission Checklist

- ✅ Complete source code in Git repository
- ✅ README with setup instructions
- ✅ `.env.example` with all required variables
- ✅ Docker Compose for full stack deployment
- ✅ Prisma schema with migrations
- ✅ Unit tests (Backend + Python)
- ✅ E2E test for HDFC demo
- ✅ Working demo script
- 🎥 **TODO: Record and upload demo video to YouTube**
- 🔗 **TODO: Add YouTube link to README**
- 🔗 **TODO: Make repository public**

## 🐛 Troubleshooting

### Services won't start
```bash
# Check Docker logs
docker-compose logs backend
docker-compose logs agents

# Restart services
docker-compose restart
```

### Database connection errors
```bash
# Ensure PostgreSQL is running
docker-compose ps

# Check connection string in .env
DATABASE_URL="postgresql://postgres:password@localhost:5432/financebot"
```

### API key errors
- Verify keys are correctly set in `.env`
- Ensure no extra spaces or quotes
- At least one LLM and one search provider must be configured

### Frontend build errors
```bash
cd frontend
rm -rf node_modules .next
npm install
npm run dev
```

## 📄 License

MIT

## 👥 Author

**Deqode Labs Candidate**

---

Built with ❤️ using Next.js, NestJS, Python, LangGraph, and AI