@echo off
echo Setting up Windows Firewall rules for network access...
echo.

REM Allow backend port 8001
netsh advfirewall firewall add rule name="SAKTHI Backend (Port 8001)" dir=in action=allow protocol=TCP localport=8001

REM Allow frontend port 80
netsh advfirewall firewall add rule name="SAKTHI Frontend (Port 80)" dir=in action=allow protocol=TCP localport=80

REM Allow Node.js
netsh advfirewall firewall add rule name="Node.js" dir=in action=allow program="C:\Program Files\nodejs\node.exe" enable=yes

echo.
echo ✓ Firewall rules added successfully!
echo.
echo Your application is now accessible on the local network:
echo   - Frontend: http://10.251.184.150
echo   - Backend:  http://10.251.184.150:8001
echo.
pause
