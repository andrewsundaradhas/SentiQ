# SentimentEdge AI - Push to GitHub
# Run this script in a NEW PowerShell window

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SentimentEdge AI - Push to GitHub" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to project directory
Set-Location "C:\Users\Adlin\market sentiment analysis"

# Check Git installation
Write-Host "Checking Git installation..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "✓ $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git not found!" -ForegroundColor Red
    Write-Host "Please install Git first: https://git-scm.com/download/win" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Initialize repository
Write-Host ""
Write-Host "Initializing Git repository..." -ForegroundColor Yellow
git init

# Configure user
Write-Host ""
Write-Host "Configuring Git user..." -ForegroundColor Yellow
git config user.name "andrewsundaradhas"
git config user.email "andrew.sundaradhas2023@vitstudent.ac.in"
Write-Host "✓ User: andrewsundaradhas <andrew.sundaradhas2023@vitstudent.ac.in>" -ForegroundColor Green

# Create main branch
Write-Host ""
Write-Host "Creating main branch..." -ForegroundColor Yellow
git branch -M main

# Add remote
Write-Host ""
Write-Host "Adding remote repository..." -ForegroundColor Yellow
git remote add origin https://github.com/andrewsundaradhas/SentiQ.git 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Remote already exists, updating URL..." -ForegroundColor Yellow
    git remote set-url origin https://github.com/andrewsundaradhas/SentiQ.git
}
Write-Host "✓ Remote: https://github.com/andrewsundaradhas/SentiQ.git" -ForegroundColor Green

# Add all files
Write-Host ""
Write-Host "Adding all files..." -ForegroundColor Yellow
git add .
Write-Host "✓ Files staged" -ForegroundColor Green

# Create commit
Write-Host ""
Write-Host "Creating commit..." -ForegroundColor Yellow
git commit -m "Initial commit: SentimentEdge AI Platform - Complete MVP and Phase 2

Features:
- Backend API with FastAPI (sentiment, alerts, analytics, portfolio)
- Frontend dashboard with React + TypeScript
- Data ingestion layer (Twitter, Reddit, News)
- NLP engine with FinBERT sentiment analysis
- Docker Compose infrastructure
- Comprehensive documentation and guides"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Commit created" -ForegroundColor Green
} else {
    Write-Host "✗ Commit failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Ready to push
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Ready to push to GitHub!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "AUTHENTICATION REQUIRED:" -ForegroundColor Yellow
Write-Host "Username: andrewsundaradhas" -ForegroundColor White
Write-Host "Password: Use Personal Access Token (NOT your GitHub password)" -ForegroundColor White
Write-Host ""
Write-Host "Get token at: https://github.com/settings/tokens" -ForegroundColor Cyan
Write-Host "Select scope: repo (full control)" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to continue with push"

# Push to GitHub
Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "SUCCESS! Code pushed to GitHub" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "View your repository at:" -ForegroundColor Cyan
    Write-Host "https://github.com/andrewsundaradhas/SentiQ" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "Push failed!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common solutions:" -ForegroundColor Yellow
    Write-Host "1. Create Personal Access Token at: https://github.com/settings/tokens" -ForegroundColor White
    Write-Host "2. Use GitHub Desktop instead: https://desktop.github.com" -ForegroundColor White
    Write-Host "3. If repo has content, run:" -ForegroundColor White
    Write-Host "   git pull origin main --allow-unrelated-histories" -ForegroundColor Cyan
    Write-Host "   git push -u origin main" -ForegroundColor Cyan
    Write-Host ""
}

Read-Host "Press Enter to exit"
