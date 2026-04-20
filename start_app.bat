@echo off
TITLE School Admission System Launcher
COLOR 0B

echo ===================================================
echo     OXFORD SECONDARY SCHOOL ADMISSION SYSTEM
echo ===================================================
echo.

:: Step 1: Install Dependencies
echo [STEP 1/3] Checking and installing dependencies...
echo Please wait, this may take a moment...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to install dependencies. 
    echo Please ensure Node.js is installed and you have an active internet connection.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [STEP 2/3] Preparing the browser...
:: Small delay to allow user to read the console before browser pops up
timeout /t 2 /nobreak > nul
start "" "http://localhost:3000"

echo.
echo [STEP 3/3] Starting the backend server...
echo ---------------------------------------------------
echo Server is running at http://localhost:3000
echo Keep this window open to maintain the server.
echo Press Ctrl+C twice to stop the server.
echo ---------------------------------------------------
echo.

:: Step 2: Run the Server
npm start

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Server crashed or port 3000 is already in use.
    echo Please close any other running instances and try again.
    pause
)

pause
