@echo off
title SHADOWAR DETECTION ENGINE - SETUP & RUN
echo ===================================================
echo    SHADOWAR: ADVANCED DETECTION ENGINE
echo ===================================================
echo.

:: Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in your PATH.
    echo Please install Python 3.8+ from python.org and try again.
    pause
    exit /b
)

echo [*] Python detected.
echo [*] Installing/Updating required dependencies...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies. Check your internet connection.
    pause
    exit /b
)

echo.
echo [*] Dependencies verified.
echo [*] Checking for Engine Data (engine_data.bin)...

if not exist "engine_data.bin" (
    echo [CRITICAL ERROR] engine_data.bin not found in the backend folder!
    echo The Logic Engine is missing. Please ensure engine_data.bin is in this directory.
    pause
    exit /b
)

echo [*] Detection Engine and Logic detected.
echo [*] Starting Shadowar Detection Server...
echo.
echo ---------------------------------------------------
echo SERVING ON: http://localhost:5001
echo PRESS CTRL+C TO SHUT DOWN THE ENGINE
echo ---------------------------------------------------
python app.py

pause
