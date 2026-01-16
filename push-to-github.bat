@echo off
echo ========================================
echo SentimentEdge AI - Push to GitHub
echo ========================================
echo.

cd /d "C:\Users\Adlin\market sentiment analysis"

echo Checking Git installation...
git --version
if errorlevel 1 (
    echo ERROR: Git not found in PATH
    echo Please restart PowerShell and try again
    pause
    exit /b 1
)

echo.
echo Initializing Git repository...
git init

echo.
echo Configuring Git user...
git config user.name "andrewsundaradhas"
git config user.email "andrew.sundaradhas2023@vitstudent.ac.in"

echo.
echo Creating main branch...
git branch -M main

echo.
echo Adding remote repository...
git remote add origin https://github.com/andrewsundaradhas/SentiQ.git 2>nul
if errorlevel 1 (
    echo Remote already exists, updating URL...
    git remote set-url origin https://github.com/andrewsundaradhas/SentiQ.git
)

echo.
echo Adding all files...
git add .

echo.
echo Creating commit...
git commit -m "Initial commit: SentimentEdge AI Platform - Complete MVP and Phase 2 Implementation

Features:
- Backend API with FastAPI (sentiment, alerts, analytics, portfolio)
- Frontend dashboard with React + TypeScript
- Data ingestion layer (Twitter, Reddit, News)
- NLP engine with FinBERT sentiment analysis
- Docker Compose infrastructure
- Comprehensive documentation and guides"

echo.
echo ========================================
echo Ready to push to GitHub!
echo ========================================
echo.
echo Repository: https://github.com/andrewsundaradhas/SentiQ.git
echo.
echo IMPORTANT: You may need to authenticate with GitHub
echo Options:
echo 1. Use GitHub Desktop (recommended for first-time users)
echo 2. Use Personal Access Token as password
echo 3. Set up SSH keys
echo.
pause

echo.
echo Pushing to GitHub...
git push -u origin main

if errorlevel 1 (
    echo.
    echo ========================================
    echo Push failed! Common solutions:
    echo ========================================
    echo.
    echo 1. If repository has existing content:
    echo    git pull origin main --allow-unrelated-histories
    echo    git push -u origin main
    echo.
    echo 2. If authentication failed:
    echo    - Use GitHub Desktop instead
    echo    - Or create Personal Access Token at:
    echo      https://github.com/settings/tokens
    echo.
    pause
) else (
    echo.
    echo ========================================
    echo SUCCESS! Code pushed to GitHub
    echo ========================================
    echo.
    echo View your repository at:
    echo https://github.com/andrewsundaradhas/SentiQ
    echo.
    pause
)
