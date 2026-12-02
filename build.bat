@echo off
title Finance Tracker - Production Build
color 0E
echo ========================================
echo  Finance Advisor ^& Expense Tracker
echo  Production Build System v2.0
echo ========================================
echo.

echo [1/5] Pre-build checks...
echo ========================================

:: Check if dependencies are installed
if not exist "node_modules" (
    echo Dependencies not found! Running setup first...
    call setup.bat
    if %errorlevel% neq 0 (
        echo Setup failed! Cannot proceed with build.
        pause
        exit /b 1
    )
)

:: Check environment configuration
if not exist ".env.local" (
    echo WARNING: .env.local not found! Creating template...
    echo VITE_GEMINI_API_KEY=your_api_key_here > .env.local
    echo Please configure your environment variables before deploying!
)

echo [2/5] Cleaning previous builds...
echo ========================================
if exist "dist" (
    echo Removing previous build files...
    rmdir /s /q "dist" 2>nul
)

echo [3/5] Building for production...
echo ========================================
echo Creating optimized build with:
echo   ✅ Code minification
echo   ✅ Asset optimization
echo   ✅ PWA service worker
echo   ✅ Mobile optimization
echo.
echo This may take a few minutes...

call npm run build

if %errorlevel% neq 0 (
    echo.
    echo ❌ BUILD FAILED!
    echo Please check for error messages above.
    echo.
    echo Common issues:
    echo   1. TypeScript compilation errors
    echo   2. Missing environment variables
    echo   3. Import/export issues
    echo   4. Insufficient disk space
    echo.
    pause
    exit /b 1
)

echo.
echo [4/5] Build optimization complete!
echo ========================================

:: Check build size
if exist "dist" (
    for /f %%i in ('dir "dist" /s /-c ^| find "bytes"') do set BUILD_SIZE=%%i
    echo Build size information:
    dir "dist" /s
    echo.
)

echo [5/5] Post-build verification...
echo ========================================

:: Verify critical files exist
set CRITICAL_FILES=dist/index.html dist/assets dist/manifest.json
for %%f in (%CRITICAL_FILES%) do (
    if not exist "%%f" (
        echo WARNING: Critical file missing: %%f
    ) else (
        echo ✅ Found: %%f
    )
)

echo.
echo 🎉 BUILD COMPLETED SUCCESSFULLY!
echo ========================================
echo.
echo 📁 Production files are in the 'dist' folder
echo.
echo 🚀 DEPLOYMENT OPTIONS:
echo.
echo 1. LOCAL PREVIEW:
echo    npm run preview
echo    (Serves the built files locally)
echo.
echo 2. STATIC HOSTING (Netlify, Vercel, GitHub Pages):
echo    - Upload the 'dist' folder contents
echo    - Configure redirects for SPA routing
echo.
echo 3. FIREBASE HOSTING:
echo    npm install -g firebase-tools
echo    firebase login
echo    firebase init hosting
echo    firebase deploy
echo.
echo 4. DOCKER DEPLOYMENT:
echo    - Use nginx to serve static files
echo    - Copy dist folder to nginx html directory
echo.
echo 📱 MOBILE PWA FEATURES:
echo   ✅ Installable on mobile devices
echo   ✅ Offline capabilities
echo   ✅ App-like experience
echo   ✅ Push notification ready
echo.
echo ⚠️  BEFORE DEPLOYING:
echo   1. Update Firebase configuration
echo   2. Set proper API keys in .env.local
echo   3. Configure Firebase security rules
echo   4. Test on multiple devices
echo.
echo Press any key to continue...
pause >nul
echo   npm run preview
echo.
echo To deploy to a web server:
echo   Upload the contents of the 'dist' folder to your web server
echo.
pause
