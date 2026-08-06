@echo off
echo Starting MongoDB Local Server...

REM Specific path found via search
set "MONGOD_PATH=C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe"

if not exist "%MONGOD_PATH%" (
    echo.
    echo ❌ Could not find mongod.exe at expected location:
    echo %MONGOD_PATH%
    echo.
    echo Searching for alternate locations...
    REM Fallback check for other versions
    if exist "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" set "MONGOD_PATH=C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"
    if exist "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" set "MONGOD_PATH=C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" 
)

echo ✅ Found MongoDB at: %MONGOD_PATH%
echo 📂 Using local data directory: %~dp0mongo_data

if not exist "%~dp0mongo_data" mkdir "%~dp0mongo_data"

echo.
echo 🚀 Starting Database Server...
"%MONGOD_PATH%" --dbpath "%~dp0mongo_data" --bind_ip 127.0.0.1 --port 27017

if errorlevel 1 (
    echo.
    echo ❌ MongoDB failed to start.
    echo Check if another instance is running.
    pause
)
