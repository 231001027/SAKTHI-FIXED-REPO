@echo off
echo ============================================
echo Sakthi Training Management System
echo Starting with Local IP: 192.168.7.200
echo ============================================
echo.

REM Start Backend Server
echo Starting Backend Server...
start "Backend Server - Port 8000" cmd /k "cd /d %~dp0backend && node index.js"

REM Wait for backend to initialize
timeout /t 5 /nobreak

REM Start Frontend Server with local IP
echo Starting Frontend Server...
start "Frontend Server - Port 5001" cmd /k "cd /d %~dp0frontend && set HOST=192.168.7.200 && set PORT=5001 && npm start"

echo.
echo ============================================
echo Application URLs:
echo Backend API: http://192.168.7.200:8000
echo Frontend App: http://192.168.7.200:5001
echo.
echo Also accessible via:
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5001
echo ============================================
echo.
echo Both servers are starting in separate windows.
echo Please wait 30-60 seconds for the frontend to fully load.
echo.
pause




