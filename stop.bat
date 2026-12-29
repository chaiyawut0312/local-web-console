
@echo off
setlocal EnableExtensions
cd /d "%~dp0"

title Local Web Console Stop

set "PIDFILE=%~dp0server.pid"

echo ========================================
echo       LOCAL WEB CONSOLE STOP
echo ========================================

if not exist "%PIDFILE%" (
    echo [WARNING] PID file not found.
    echo Server may not be running.
    pause
    exit /b 0
)

set /p SERVER_PID=<"%PIDFILE%"

if "%SERVER_PID%"=="STARTING" (
    echo [WARNING] Server is still starting.
    echo Please try again shortly.
    pause
    exit /b 1
)

echo [INFO] Stopping server PID: %SERVER_PID%

powershell -NoProfile -Command ^
 "$id=%SERVER_PID%; $p=Get-CimInstance Win32_Process -Filter ('ProcessId='+$id); if($p -and $p.Name -eq 'node.exe' -and $p.CommandLine -like '*server.js*'){Stop-Process -Id $id -Force; exit 0}else{exit 1}"

if errorlevel 1 (
    echo [WARNING] Server process not found or PID mismatch.
) else (
    echo [SUCCESS] Server stopped.
)

del "%PIDFILE%" 2>nul

echo ========================================
pause
exit /b 0
