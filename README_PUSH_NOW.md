# ⚠️ IMPORTANT: You Must Open a NEW PowerShell Window

## Why?

Git was just installed, but your **current PowerShell session** doesn't have the updated PATH environment variable. You need to start a **fresh PowerShell window** for Git to work.

---

## 🚀 Steps to Push to GitHub

### Step 1: Open a NEW PowerShell Window

**DO NOT use this current window!**

1. Press `Windows Key`
2. Type "PowerShell"
3. Click "Windows PowerShell" to open a **NEW window**

### Step 2: Navigate to Project

In the **NEW PowerShell window**, run:
```powershell
cd "C:\Users\Adlin\market sentiment analysis"
```

### Step 3: Run the Push Script

```powershell
.\push-to-github.bat
```

The script will:
1. ✅ Verify Git is installed
2. ✅ Initialize repository
3. ✅ Configure your credentials (andrewsundaradhas / andrew.sundaradhas2023@vitstudent.ac.in)
4. ✅ Add all files
5. ✅ Create commit
6. ✅ Push to https://github.com/andrewsundaradhas/SentiQ.git

---

## 🔐 Authentication

When Git asks for credentials:

**Username**: andrewsundaradhas

**Password**: Use a **Personal Access Token** (NOT your GitHub password)

### How to Get Personal Access Token:

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name: "SentiQ Push"
4. Select scope: ✅ **repo** (full control of private repositories)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)
7. Use this token as your password when pushing

---

## 🎯 Alternative: GitHub Desktop (Recommended for First Time)

If you want to avoid command line authentication:

1. **Download GitHub Desktop**: https://desktop.github.com
2. **Install and sign in** with your GitHub account
3. **Add existing repository**:
   - Click "File" → "Add local repository"
   - Browse to: `C:\Users\Adlin\market sentiment analysis`
   - Click "Add repository"
4. **Commit changes**:
   - You'll see all files listed
   - Add commit message: "Initial commit: SentimentEdge AI Platform"
   - Click "Commit to main"
5. **Publish repository**:
   - Click "Publish repository"
   - Repository name: SentiQ
   - Click "Publish repository"

Done! No command line needed! ✨

---

## ✅ Verify Success

After pushing (either method), visit:
**https://github.com/andrewsundaradhas/SentiQ**

You should see all your files! 🎉

---

## 📦 What's Being Pushed

Your complete SentimentEdge AI platform:

- ✅ Backend API (FastAPI)
- ✅ Frontend Dashboard (React + TypeScript)
- ✅ Data Ingestion (Twitter, Reddit, News)
- ✅ NLP Engine (FinBERT)
- ✅ Docker Infrastructure
- ✅ Documentation & Guides
- ✅ Startup Scripts

**~50+ files, ~15 MB total**

---

## 💡 Quick Summary

**Current window**: Git not available (PATH not updated)

**Solution**: Open **NEW PowerShell window** and run:
```powershell
cd "C:\Users\Adlin\market sentiment analysis"
.\push-to-github.bat
```

**Or use GitHub Desktop** for the easiest experience!

---

Ready to push? Open that new PowerShell window! 🚀
