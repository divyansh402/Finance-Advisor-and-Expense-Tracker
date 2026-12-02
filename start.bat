@echo off
title Finance Tracker - Development Server
color 0B
echo ========================================
echo  Finance Advisor ^& Expense Tracker
echo  Development Server v2.0
echo ========================================
echo.

:: Check if dependencies are installed
echo [1/4] Checking project setup...
if not exist "node_modules" (
    echo Dependencies not found! Running setup first...
    echo.
    call setup.bat
    if %errorlevel% neq 0 (
        echo Setup failed! Please check the errors above.
        pause
        exit /b 1
    )
    echo.
)

:: Check environment file
echo [2/4] Checking environment configuration...
if not exist ".env.local" (
    echo WARNING: .env.local file not found!
    echo Creating basic environment file...
    echo VITE_GEMINI_API_KEY=your_api_key_here > .env.local
    echo Please update .env.local with your actual API key.
    echo.
)

:: Get local IP for mobile testing
echo [3/4] Network configuration...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set LOCAL_IP=%%a
    goto :ip_found
)
:ip_found
set LOCAL_IP=%LOCAL_IP: =%

echo Development server will be available at:
echo   🖥️  Desktop: http://localhost:5173
echo   📱 Mobile:  http://%LOCAL_IP%:5173
echo.
echo 📱 MOBILE TESTING TIPS:
echo   - Ensure your mobile device is on the same WiFi network
echo   - Add to home screen for PWA experience
echo   - Test both portrait and landscape orientations
echo.

echo [4/4] Starting development server...
echo ========================================

:: Start the development server with host option for mobile access
echo Starting Vite development server...
echo.
echo 🎯 Features Available:
echo   ✅ Hot Module Replacement (HMR)
echo   ✅ Mobile-responsive design
echo   ✅ PWA capabilities
echo   ✅ Real-time database sync
echo   ✅ AI-powered financial advice
echo.
echo 🔧 Development Controls:
echo   📝 Edit files to see live changes
echo   🔄 Press 'r' + Enter to restart
echo   ⏹️  Press Ctrl+C to stop server
echo   🌐 Press 'o' + Enter to open in browser
echo.

:: Start with host flag to allow mobile access
call npm run dev -- --host

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to start development server!
    echo Please check for any error messages above.
    echo.
    echo Common solutions:
    echo 1. Make sure all dependencies are installed: npm install
    echo 2. Check if port 5173 is already in use
    echo 3. Restart your terminal/command prompt
    echo.
    pause
)
