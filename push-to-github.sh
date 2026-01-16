# Quick Commands to Push to GitHub

# After installing Git, run these commands in PowerShell:

# 1. Navigate to project directory
cd "C:\Users\Adlin\market sentiment analysis"

# 2. Initialize repository
git init

# 3. Configure git (replace with your email)
git config user.name "andrewsundaradhas"
git config user.email "your-email@example.com"

# 4. Add all files
git add .

# 5. Create initial commit
git commit -m "Initial commit: SentimentEdge AI platform

Complete implementation including:
- Backend API with FastAPI
- Frontend dashboard with React + TypeScript  
- Data ingestion (Twitter, Reddit, News)
- NLP engine with FinBERT
- Docker infrastructure
- Comprehensive documentation"

# 6. Add remote repository
git remote add origin https://github.com/andrewsundaradhas/SentiQ.git

# 7. Push to GitHub
# If repository is empty:
git branch -M main
git push -u origin main

# If repository has existing content:
git pull origin main --allow-unrelated-histories
git push -u origin main
