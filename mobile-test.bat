@echo off
title Finance Tracker - Mobile Testing
color 0D
echo ========================================
echo  Finance Advisor ^& Expense Tracker
echo  Mobile Testing Helper
echo ========================================
echo.

echo 📱 MOBILE TESTING SETUP
echo ========================================
echo.

:: Get local IP address
echo Detecting network configuration...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set LOCAL_IP=%%a
    goto :ip_found
)
:ip_found
set LOCAL_IP=%LOCAL_IP: =%

echo Your local IP address: %LOCAL_IP%
echo.

echo 🌐 MOBILE ACCESS URLS:
echo ========================================
echo Development Server: http://%LOCAL_IP%:5173
echo Production Preview: http://%LOCAL_IP%:4173
echo.

echo 📋 MOBILE TESTING CHECKLIST:
echo ========================================
echo.
echo BEFORE TESTING:
echo   ☐ Ensure mobile device is on same WiFi network
echo   ☐ Start development server (start.bat)
echo   ☐ Disable firewall if connection issues occur
echo.
echo FEATURES TO TEST:
echo   ☐ Responsive layout (portrait/landscape)
echo   ☐ Touch interactions (buttons, forms, swipes)
echo   ☐ PWA installation ("Add to Home Screen")
echo   ☐ Offline functionality
echo   ☐ Authentication (Google login)
echo   ☐ Transaction entry forms
echo   ☐ Navigation between pages
echo   ☐ Charts and analytics display
echo   ☐ Settings and profile pages
echo.
echo PERFORMANCE TESTING:
echo   ☐ Page load speed
echo   ☐ Smooth animations
echo   ☐ Database sync speed
echo   ☐ AI response time
echo.
echo 🔧 TROUBLESHOOTING:
echo ========================================
echo.
echo If mobile can't connect:
echo   1. Check Windows Firewall settings
echo   2. Ensure both devices on same network
echo   3. Try http://%LOCAL_IP%:5173 directly in mobile browser
echo   4. Use 'ipconfig' to verify IP address
echo.
echo For PWA testing:
echo   1. Open in mobile browser (Chrome/Safari)
echo   2. Look for "Add to Home Screen" option
echo   3. Install and test app-like behavior
echo   4. Test offline mode (airplane mode)
echo.
echo 📱 QR CODE GENERATION:
echo ========================================
echo You can generate a QR code for easy mobile access:
echo   URL: http://%LOCAL_IP%:5173
echo   Use any QR code generator online with this URL
echo.

echo 🚀 QUICK ACTIONS:
echo ========================================
echo [1] Start Development Server
echo [2] Open Network Firewall Settings
echo [3] Show IP Configuration
echo [4] Generate Connection Commands
echo [0] Exit
echo.
set /p choice="Choose an option (1-4, 0 to exit): "

if "%choice%"=="1" (
    echo Starting development server with network access...
    start.bat
) else if "%choice%"=="2" (
    echo Opening Windows Firewall settings...
    start ms-settings:network-firewall
) else if "%choice%"=="3" (
    echo Network Configuration:
    ipconfig
    pause
) else if "%choice%"=="4" (
    echo Copy these commands for mobile testing:
    echo.
    echo Development: http://%LOCAL_IP%:5173
    echo Preview:     http://%LOCAL_IP%:4173
    echo.
    echo adb command for Android testing:
    echo adb shell am start -a android.intent.action.VIEW -d "http://%LOCAL_IP%:5173"
    echo.
    pause
) else (
    echo Goodbye!
    timeout /t 2 >nul
)
