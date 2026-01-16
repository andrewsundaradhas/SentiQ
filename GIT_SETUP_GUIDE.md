# Git Setup and Push to GitHub Guide

## Issue: Git Not Installed

Git is not currently installed or not in your system PATH. Follow these steps to install Git and push your code to GitHub.

---

## Step 1: Install Git

### Option A: Download Git for Windows

1. Go to https://git-scm.com/download/win
2. Download the latest version (64-bit recommended)
3. Run the installer with default settings
4. **Important**: Make sure "Git from the command line and also from 3rd-party software" is selected
5. Restart your terminal/PowerShell after installation

### Option B: Install via Winget (Windows Package Manager)

```powershell
winget install --id Git.Git -e --source winget
```

### Verify Installation

After installation, open a new PowerShell window and run:
```powershell
git --version
```

You should see something like: `git version 2.43.0.windows.1`

---

## Step 2: Configure Git (First Time Setup)

```powershell
# Set your name
git config --global user.name "andrewsundaradhas"

# Set your email (use your GitHub email)
git config --global user.email "your-email@example.com"

# Verify configuration
git config --list
```

---

## Step 3: Initialize Repository and Push to GitHub

Once Git is installed, navigate to your project directory and run these commands:

```powershell
# Navigate to project directory
cd "C:\Users\Adlin\market sentiment analysis"

# Initialize git repository
git init

# Add all files
git add .

# Check what will be committed
git status

# Create initial commit
git commit -m "Initial commit: SentimentEdge AI platform with MVP and Phase 2 implementation

- Complete backend API with FastAPI (sentiment, alerts, analytics, portfolio)
- Frontend dashboard with React + TypeScript
- Data ingestion layer (Twitter, Reddit, News)
- NLP engine with FinBERT sentiment analysis
- Docker Compose infrastructure
- Comprehensive documentation"

# Add remote repository
git remote add origin https://github.com/andrewsundaradhas/SentiQ.git

# Check if remote repository already has content
git fetch origin

# If repository is empty, push directly
git push -u origin main

# If repository has content (like README), merge first
git pull origin main --allow-unrelated-histories
git push -u origin main
```

---

## Step 4: Alternative - Use GitHub Desktop

If you prefer a GUI:

1. Download GitHub Desktop: https://desktop.github.com
2. Install and sign in with your GitHub account
3. Click "Add" → "Add Existing Repository"
4. Select `C:\Users\Adlin\market sentiment analysis`
5. Commit all changes with a message
6. Click "Publish repository" or "Push origin"

---

## Step 5: Verify on GitHub

After pushing, verify at: https://github.com/andrewsundaradhas/SentiQ

You should see all your files including:
- `backend/` - API and data processing
- `frontend/` - React dashboard
- `README.md` - Project documentation
- `docker-compose.yml` - Infrastructure setup
- And all other project files

---

## What Will Be Pushed

### Backend
- FastAPI application (`backend/api/`)
- Data ingestion connectors (`backend/ingestion/`)
- NLP sentiment model (`backend/nlp/`)
- Requirements files

### Frontend
- React dashboard (`frontend/dashboard/`)
- All components and pages
- TypeScript configuration
- TailwindCSS setup

### Infrastructure
- Docker Compose configuration
- Environment variables template
- Startup scripts

### Documentation
- README.md
- QUICKSTART.md
- DATA_INGESTION_GUIDE.md
- Implementation plans

---

## Troubleshooting

### "Git is not recognized"
- Restart your terminal after installing Git
- Make sure Git is in your PATH: `$env:PATH`
- Reinstall Git with "Add to PATH" option selected

### "Permission denied (publickey)"
You need to set up SSH keys or use HTTPS with credentials:

**Option 1: HTTPS with Personal Access Token**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate new token with `repo` scope
3. Use token as password when pushing

**Option 2: SSH Keys**
```powershell
# Generate SSH key
ssh-keygen -t ed25519 -C "your-email@example.com"

# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add to GitHub: Settings → SSH and GPG keys → New SSH key
```

### "Repository not found"
- Verify repository exists: https://github.com/andrewsundaradhas/SentiQ
- Check you have write access
- Verify remote URL: `git remote -v`

### "Failed to push some refs"
```powershell
# Pull first, then push
git pull origin main --allow-unrelated-histories
git push origin main
```

---

## Quick Reference Commands

```powershell
# Check status
git status

# View commit history
git log --oneline

# View remote repositories
git remote -v

# Create new branch
git checkout -b feature-name

# Push to specific branch
git push origin branch-name

# Pull latest changes
git pull origin main

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard all local changes
git reset --hard HEAD
```

---

## .gitignore Already Configured

Your project already has a `.gitignore` file that excludes:
- Virtual environments (`venv/`, `env/`)
- Python cache (`__pycache__/`, `*.pyc`)
- Node modules (`node_modules/`)
- Environment files (`.env`)
- Build outputs (`dist/`, `build/`)
- IDE files (`.vscode/`, `.idea/`)

This ensures sensitive data and build artifacts are not committed.

---

## Next Steps After Pushing

1. **Add Repository Description** on GitHub
2. **Add Topics**: `sentiment-analysis`, `fintech`, `nlp`, `react`, `fastapi`
3. **Create README badges** for build status, license, etc.
4. **Set up GitHub Actions** for CI/CD (optional)
5. **Enable GitHub Pages** for documentation (optional)

---

## Need Help?

If you encounter any issues:
1. Check Git installation: `git --version`
2. Verify GitHub repository exists and you have access
3. Check error messages carefully
4. Try GitHub Desktop as an alternative

Once Git is installed, run the commands in Step 3 to push your code!
