@echo off
echo Stopping Python ML Service...
taskkill /F /FI "WINDOWTITLE eq Python ML Service*" 2>nul
taskkill /F /IM python.exe /FI "WINDOWTITLE eq *app.py*" 2>nul
timeout /t 2 >nul
echo.
echo Starting Python ML Service...
start "Python ML Service" cmd /k "python app.py"
echo.
echo ML Service restarted!
echo Check the new window to see if it started successfully.
pause

