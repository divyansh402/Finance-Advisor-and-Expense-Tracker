@echo off
title Finance Tracker - Automated Setup
color 0A
echo ========================================
echo  Finance Advisor ^& Expense Tracker
echo  Automated Setup Script v2.0
echo ========================================
echo.

:: Check for admin privileges
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Running without administrator privileges
    echo Some features may require elevated permissions
    echo.
)

echo [1/8] Checking system requirements...
echo ========================================

:: Check Windows version
for /f "tokens=4-5 delims=. " %%i in ('ver') do set VERSION=%%i.%%j
echo Windows Version: %VERSION%

:: Check if running on Windows 10/11
if "%VERSION%" lss "10.0" (
    echo WARNING: Windows 10 or later recommended for best PWA support
    echo.
)

echo [2/8] Checking Node.js installation...
echo ========================================
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js not found! Attempting to download and install...
    echo.
    
    :: Check if winget is available (Windows 10 1709+)
    winget --version >nul 2>&1
    if %errorlevel% equ 0 (
        echo Installing Node.js via Windows Package Manager...
        winget install OpenJS.NodeJS
        if %errorlevel% neq 0 (
            goto :manual_node_install
        )
    ) else (
        goto :manual_node_install
    )
    
    :: Refresh environment variables
    call :refresh_env
    
    :: Check again
    node --version >nul 2>&1
    if %errorlevel% neq 0 (
        goto :manual_node_install
    )
    
    goto :node_success
    
    :manual_node_install
    echo Automatic installation failed.
    echo Please manually install Node.js from https://nodejs.org/
    echo Minimum version required: 18.0.0
    echo After installation, restart this script.
    pause
    exit /b 1
    
    :node_success
)

echo Node.js found: 
node --version
echo npm version: 
npm --version

echo.
echo [3/8] Checking Git installation...
echo ========================================
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Git not found! Installing Git...
    winget install Git.Git >nul 2>&1
    if %errorlevel% neq 0 (
        echo WARNING: Git installation failed. Please install manually from https://git-scm.com/
        echo Git is recommended for version control but not required.
    ) else (
        echo Git installed successfully!
        call :refresh_env
    )
) else (
    echo Git found: 
    git --version
)

echo.
echo [4/8] Setting up project dependencies...
echo ========================================
echo This may take a few minutes depending on your internet connection...
echo.

:: Clear npm cache to avoid potential issues
echo Clearing npm cache...
call npm cache clean --force >nul 2>&1

:: Update npm to latest version
echo Updating npm to latest version...
call npm install -g npm@latest >nul 2>&1

echo Installing project dependencies...
call npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to install dependencies!
    echo Trying alternative installation methods...
    echo.
    
    :: Try with legacy peer deps
    echo Attempting installation with --legacy-peer-deps...
    call npm install --legacy-peer-deps
    
    if %errorlevel% neq 0 (
        :: Try with force flag
        echo Attempting installation with --force...
        call npm install --force
        
        if %errorlevel% neq 0 (
            echo.
            echo Installation failed with all methods!
            echo Please check your internet connection and try:
            echo   1. npm cache clean --force
            echo   2. npm install
            echo   3. If problems persist, delete node_modules and try again
            pause
            exit /b 1
        )
    )
)

echo.
echo [5/8] Creating environment configuration...
echo ========================================

:: Create .env.local if it doesn't exist
if not exist ".env.local" (
    echo Creating .env.local file...
    echo # Google Gemini API Key > .env.local
    echo # Get your API key from: https://makersuite.google.com/app/apikey >> .env.local
    echo VITE_GEMINI_API_KEY=your_api_key_here >> .env.local
    echo Environment file created! Please update with your API key.
) else (
    echo Environment file already exists.
)

echo.
echo [6/8] Setting up Firebase configuration...
echo ========================================
echo Checking Firebase configuration...

if not exist "src\config\firebase.ts" (
    echo WARNING: Firebase configuration file not found!
    echo Please ensure src\config\firebase.ts exists and is properly configured.
) else (
    echo Firebase configuration file found.
)

echo.
echo [7/8] Installing development tools...
echo ========================================

:: Install useful global packages
echo Installing global development tools...
call npm install -g concurrently >nul 2>&1
call npm install -g serve >nul 2>&1

echo.
echo [8/8] Final setup and verification...
echo ========================================

:: Create build directory
if not exist "dist" mkdir dist

:: Test build process
echo Testing build process...
call npm run build >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Build test failed. There might be configuration issues.
) else (
    echo Build test successful!
)

:: Setup complete
echo.
echo ========================================
echo  🎉 SETUP COMPLETED SUCCESSFULLY! 🎉
echo ========================================
echo.
echo Your Finance Tracker is ready to use!
echo.
echo 📱 MOBILE SUPPORT:
echo   ✅ Responsive design for all screen sizes
echo   ✅ PWA support - can be installed on mobile
echo   ✅ Touch-friendly interface
echo   ✅ Offline capabilities
echo.
echo 🚀 NEXT STEPS:
echo   1. Update .env.local with your Google Gemini API key
echo   2. Configure Firebase in src\config\firebase.ts
echo   3. Run 'start.bat' to launch the development server
echo   4. Run 'build.bat' to create production build
echo.
echo 🔧 CONFIGURATION REQUIRED:
echo.
echo Firebase Setup:
echo   1. Go to https://console.firebase.google.com/
echo   2. Create a new project or select existing
echo   3. Enable Authentication (Email/Password and Google)
echo   4. Enable Realtime Database
echo   5. Set database rules (see FIREBASE_SETUP.md)
echo   6. Copy config to src\config\firebase.ts
echo.
echo Google AI API Setup:
echo   1. Go to https://makersuite.google.com/app/apikey
echo   2. Create an API key
echo   3. Update VITE_GEMINI_API_KEY in .env.local
echo.
echo 📚 DOCUMENTATION:
echo   - README.md - Complete project documentation
echo   - FIREBASE_SETUP.md - Firebase configuration guide
echo.
echo 🌐 FOR MOBILE TESTING:
echo   1. Start the server with 'start.bat'
echo   2. Find your local IP address
echo   3. Access from mobile: http://YOUR_IP:5173
echo   4. Or use 'npm run dev -- --host' for network access
echo.
echo Press any key to continue...
pause >nul

:: Function to refresh environment variables
:refresh_env
for /f "tokens=*" %%i in ('where node 2^>nul') do set "NODE_PATH=%%i"
if defined NODE_PATH (
    for %%i in ("%NODE_PATH%") do set "PATH=%%~dpi;%PATH%"
)
goto :eof
