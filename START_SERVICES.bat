@echo off
echo ========================================
echo Starting Deep Finance Research Chatbot
echo ========================================
echo.

echo Checking if .env exists...
if not exist .env (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and add your API keys.
    pause
    exit /b 1
)

echo Starting Docker services (Postgres + Redis)...
docker-compose up -d postgres redis
echo.

echo Waiting 10 seconds for services to start...
timeout /t 10 /nobreak > nul
echo.

echo Starting Backend (Terminal 1)...
start "Backend API" cmd /k "cd backend && npm run start:dev"
timeout /t 3 /nobreak > nul

echo Starting Python Agents (Terminal 2)...
start "Python Agents" cmd /k "cd agents && venv\Scripts\activate && uvicorn main:app --reload"
timeout /t 3 /nobreak > nul

echo Starting Frontend (Terminal 3)...
start "Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Access the application at:
echo   http://localhost:3000
echo.
echo Services running in separate terminals:
echo   - Backend API: http://localhost:3001
echo   - Python Agents: http://localhost:8000
echo   - PostgreSQL: localhost:5432
echo   - Redis: localhost:6379
echo.
pause
