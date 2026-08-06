@echo off
echo Starting TomatoGuard AI Services...
echo.

echo Starting MongoDB Database...
start "MongoDB Server" cmd /k "call start-db.bat"
timeout /t 5 >nul
echo.

echo Starting Node.js API Server (Port 3000)...
start "Node.js API Server" cmd /k "cd backend && npm start"
timeout /t 3 >nul
echo.

echo Starting Python ML Service (Port 5000)...
start "Python ML Service" cmd /k "python app.py"
echo.

echo All services are starting...
echo - MongoDB: mongodb://localhost:27017
echo - Node.js API: http://localhost:3000
echo - Python ML Service: http://localhost:5000
echo.
echo Press any key to exit this launcher (services will keep running)...
pause >nul

