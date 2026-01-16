@echo off
echo ========================================
echo SentimentEdge AI - Data Ingestion Services
echo ========================================
echo.

cd backend

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Installing ingestion dependencies...
pip install -r requirements-ingestion.txt

echo.
echo ========================================
echo Starting Data Ingestion Services
echo ========================================
echo.
echo This will start:
echo 1. Twitter Connector
echo 2. Reddit Connector
echo 3. News Connector
echo 4. Sentiment Processor (FinBERT)
echo.
echo Make sure Kafka is running (docker-compose up -d)
echo.
pause

echo.
echo Starting services in separate windows...

start "Twitter Connector" cmd /k "cd /d %CD% && venv\Scripts\activate && python -m ingestion.twitter_connector"
timeout /t 2 /nobreak >nul

start "Reddit Connector" cmd /k "cd /d %CD% && venv\Scripts\activate && python -m ingestion.reddit_connector"
timeout /t 2 /nobreak >nul

start "News Connector" cmd /k "cd /d %CD% && venv\Scripts\activate && python -m ingestion.news_connector"
timeout /t 2 /nobreak >nul

start "Sentiment Processor" cmd /k "cd /d %CD% && venv\Scripts\activate && python -m nlp.sentiment_processor"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Services are running in separate windows.
echo Close those windows to stop the services.
echo.
pause
