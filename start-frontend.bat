@echo off
echo ========================================
echo SentimentEdge AI - Frontend Startup
echo ========================================
echo.

cd frontend\dashboard

echo Checking Node.js installation...
node --version
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo Checking npm installation...
npm --version
if errorlevel 1 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)

echo.
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
) else (
    echo Dependencies already installed. Run 'npm install' manually to update.
)

echo.
echo ========================================
echo Starting Vite development server...
echo Dashboard will be available at: http://localhost:3000
echo ========================================
echo.

npm run dev
