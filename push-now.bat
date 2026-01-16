@echo off
REM SentimentEdge AI - Push to GitHub (Works in Current Session)
REM This script uses the full path to Git

echo ========================================
echo SentimentEdge AI - Push to GitHub
echo ========================================
echo.

cd /d "C:\Users\Adlin\market sentiment analysis"

SET GIT="C:\Program Files\Git\cmd\git.exe"

echo Checking Git installation...
%GIT% --version
if errorlevel 1 (
    echo ERROR: Git not found at C:\Program Files\Git\cmd\git.exe
    echo Please open a NEW PowerShell window and try again
    pause
    exit /b 1
)

echo.
echo Initializing Git repository...
%GIT% init

echo.
echo Configuring Git user...
%GIT% config user.name "andrewsundaradhas"
%GIT% config user.email "andrew.sundaradhas2023@vitstudent.ac.in"

echo.
echo Creating main branch...
%GIT% branch -M main

echo.
echo Adding remote repository...
%GIT% remote add origin https://github.com/andrewsundaradhas/SentiQ.git 2>nul
if errorlevel 1 (
    echo Remote already exists, updating URL...
    %GIT% remote set-url origin https://github.com/andrewsundaradhas/SentiQ.git
)

echo.
echo Adding all files...
%GIT% add .

echo.
echo Creating commit...
%GIT% commit -m "Initial commit: SentimentEdge AI Platform - Complete MVP and Phase 2"

echo.
echo ========================================
echo Ready to push to GitHub!
echo ========================================
echo.
echo Repository: https://github.com/andrewsundaradhas/SentiQ.git
echo.
echo AUTHENTICATION REQUIRED:
echo Username: andrewsundaradhas
echo Password: Use Personal Access Token (NOT your GitHub password)
echo.
echo Get token at: https://github.com/settings/tokens
echo Select scope: repo (full control)
echo.
pause

echo.
echo Pushing to GitHub...
%GIT% push -u origin main

if errorlevel 1 (
    echo.
    echo ========================================
    echo Push failed!
    echo ========================================
    echo.
    echo Common solutions:
    echo 1. Create Personal Access Token at: https://github.com/settings/tokens
    echo 2. Use GitHub Desktop instead (easier): https://desktop.github.com
    echo 3. If repo has content: git pull origin main --allow-unrelated-histories
    echo.
    pause
) else (
    echo.
    echo ========================================
    echo SUCCESS! Code pushed to GitHub
    echo ========================================
    echo.
    echo View at: https://github.com/andrewsundaradhas/SentiQ
    echo.
    pause
)
