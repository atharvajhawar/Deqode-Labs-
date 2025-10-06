@echo off
echo ========================================
echo Deep Finance Research Chatbot Setup
echo ========================================
echo.

echo Step 1: Activating Python virtual environment...
cd agents
call venv\Scripts\activate.bat
echo.

echo Step 2: Installing minimal Python dependencies...
pip install --no-cache-dir fastapi==0.109.0 uvicorn==0.27.0 pydantic==2.6.0 python-dotenv==1.0.1 redis==5.0.1 httpx==0.26.0
echo.

echo Step 3: Installing LangChain (this may take a moment)...
pip install --no-cache-dir langchain langchain-openai langchain-community
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure your .env file has API keys
echo 2. Start services: docker-compose up -d
echo 3. Initialize database:
echo    cd backend
echo    npm run db:generate
echo    npm run db:migrate
echo    npm run db:seed
echo.
echo 4. Access the app at http://localhost:3000
echo.
pause
