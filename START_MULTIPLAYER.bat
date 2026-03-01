@echo off
title ANURAG GAMING ZONE - Multiplayer Server

echo.
echo ╔══════════════════════════════════════════╗
echo ║   ANURAG GAMING ZONE - MULTIPLAYER       ║
echo ╚══════════════════════════════════════════╝
echo.

:: Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org
    echo Download the LTS version
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo Node.js found: %NODE_VER%

:: Install dependencies
if not exist "node_modules\" (
    echo.
    echo Installing dependencies (first time only)...
    npm install
    echo Dependencies installed!
)

echo.
echo Starting servers...
echo.
echo   Game files:  http://localhost:8000
echo   Multiplayer: ws://localhost:8080
echo.

:: Get local IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        echo   LAN Access: http://%%b:8000
        echo   Share this with your friend on the same WiFi!
        goto :found_ip
    )
)
:found_ip

echo.
echo Opening browser...
timeout /t 1 /nobreak >nul
start http://localhost:8000

echo.
echo ╔══════════════════════════════════════════╗
echo ║  Press Ctrl+C to stop the server         ║
echo ╚══════════════════════════════════════════╝
echo.

node server.js
pause
