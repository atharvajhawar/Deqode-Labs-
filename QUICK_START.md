# Quick Start Guide - Fixed Dependencies ✅

## ✅ Dependencies Installed Successfully!

All npm dependencies have been installed. Follow these steps to complete setup:

## Step 1: Install Python Dependencies

```bash
cd agents
pip install -r requirements.txt
cd ..
```

## Step 2: Configure Environment Variables

Edit the `.env` file and add your API keys:

```bash
# Required: At least ONE LLM provider
OPENAI_API_KEY="sk-..."              # Get from https://platform.openai.com/api-keys
# OR
ANTHROPIC_API_KEY="sk-ant-..."       # Get from https://console.anthropic.com
# OR
GOOGLE_AI_API_KEY="AI..."            # Get from https://makersuite.google.com/app/apikey

# Required: At least ONE search provider
TAVILY_API_KEY="tvly-..."            # Get from https://tavily.com (Recommended - 1000 free searches/month)
# OR
BRAVE_API_KEY="BSA..."               # Get from https://brave.com/search/api/
# OR
SERPER_API_KEY="..."                 # Get from https://serper.dev

# Optional: Vector store
PINECONE_API_KEY="..."               # Get from https://www.pinecone.io
PINECONE_ENVIRONMENT="us-west1-gcp"
```

**Note**: You can start with just Tavily (free 1000 searches/month) and OpenAI for testing.

## Step 3: Start Services with Docker

```bash
# Start PostgreSQL and Redis
docker-compose up -d postgres redis

# Wait 10 seconds for services to start
```

## Step 4: Initialize Database

```bash
cd backend
npm run db:generate
npm run db:migrate
npm run db:seed
cd ..
```

## Step 5: Start the Application

### Option A: With Docker (Recommended)
```bash
docker-compose up -d
```

### Option B: Manual (for development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Python Agents:**
```bash
cd agents
uvicorn main:app --reload
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 6: Test the Application

1. Open browser to: http://localhost:3000
2. Click "Get Started" and register a new account
3. Create a new thread
4. Ask: **"Is HDFC Bank undervalued vs peers in last 2 quarters?"**
5. Watch the streaming response with thinking traces
6. Check sources in the right panel
7. Export report as Markdown or HTML

## Troubleshooting

### Python Installation Issues

If you get errors installing Python packages:

```bash
# On Windows
python -m pip install --upgrade pip
pip install -r requirements.txt

# On Mac/Linux
python3 -m pip install --upgrade pip
pip3 install -r requirements.txt
```

### Database Connection Issues

If database connection fails:

```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Port Already in Use

If you get "port already in use" errors:

```bash
# Check what's using the port
# Windows:
netstat -ano | findstr :3000

# Mac/Linux:
lsof -i :3000

# Kill the process or use different ports in docker-compose.yml
```

## Running Tests

```bash
# Backend unit tests
cd backend
npm test

# Python tests
cd agents
pytest

# E2E tests (requires services running)
cd e2e
npm test
```

## Next Steps

1. ✅ All dependencies installed
2. 📝 Add API keys to `.env`
3. 🚀 Start services
4. 🗄️ Initialize database
5. 🧪 Test the application
6. 🎥 Record demo video
7. 📤 Push to GitHub and make public

## Common Commands

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f agents

# Restart services
docker-compose restart

# Stop all services
docker-compose down

# Remove volumes (clean database)
docker-compose down -v

# Database GUI
cd backend
npm run db:studio
```

## API Keys for Testing (Free Tiers)

- **Tavily Search**: https://tavily.com - 1000 free searches/month
- **OpenAI**: https://platform.openai.com - $5 free credit for new users
- **Anthropic Claude**: https://console.anthropic.com - Free tier available

## Success Indicators

You'll know it's working when:

- ✅ Frontend loads at http://localhost:3000
- ✅ You can register and login
- ✅ You can create threads
- ✅ Messages stream in real-time
- ✅ Sources appear in right panel
- ✅ Reports can be exported
- ✅ No errors in browser console
- ✅ Backend responds at http://localhost:3001/health
- ✅ Agents respond at http://localhost:8000/health

## Need Help?

Check the main README.md for detailed documentation or the troubleshooting section.

---

**You're almost there! Just add API keys and start the services.** 🚀
