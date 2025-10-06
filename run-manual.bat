@echo off
echo Starting Deep Finance Research Chatbot (Manual Setup)
echo.

echo Step 1: Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo Failed to install backend dependencies
    pause
    exit /b 1
)

echo.
echo Step 2: Installing frontend dependencies...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo Failed to install frontend dependencies
    pause
    exit /b 1
)

echo.
echo Step 3: Installing Python dependencies...
cd ..\agents
pip install -r requirements.txt
if errorlevel 1 (
    echo Failed to install Python dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed successfully!
echo.
echo To run the application:
echo 1. You need PostgreSQL and Redis running locally
echo 2. Run: cd backend && npm run start:dev
echo 3. Run: cd frontend && npm run dev
echo 4. Run: cd agents && uvicorn main:app --reload
echo.
echo Or install Docker Desktop and run: docker-compose up -d
pause