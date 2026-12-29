
@echo off
setlocal EnableExtensions
cd /d "%~dp0"

title Local Web Console

set "PIDFILE=%~dp0server.pid"
set "LOGFILE=%~dp0server.log"

echo ========================================
echo       LOCAL WEB CONSOLE START
echo ========================================

:: Check Node.js
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed.
    pause
    exit /b 1
)

:: Check npm
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed.
    pause
    exit /b 1
)

:: Check required files
if not exist "package.json" (
    echo [ERROR] package.json not found.
    pause
    exit /b 1
)

if not exist "server.js" (
    echo [ERROR] server.js not found.
    pause
    exit /b 1
)

:: Check existing PID
if exist "%PIDFILE%" (
    set /p OLD_PID=<"%PIDFILE%"
    powershell -NoProfile -Command ^
      "$p=Get-Process -Id %OLD_PID% -ErrorAction SilentlyContinue; if($p -and $p.ProcessName -eq 'node'){exit 1}else{exit 0}"

    if not errorlevel 1 (
        del "%PIDFILE%" 2>nul
    ) else (
        echo [WARNING] Server may already be running.
        exit /b 0
    )
)

:: Check and install dependencies
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    call npm install

    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [INFO] Dependencies already installed.
)

:: Create hidden launcher
set "VBS=%TEMP%\local_web_console_%RANDOM%.vbs"

(
echo Set fso = CreateObject("Scripting.FileSystemObject"^)
echo Set shell = CreateObject("WScript.Shell"^)
echo Set out = fso.CreateTextFile("%PIDFILE%", True^)
echo out.WriteLine "STARTING"
echo out.Close
echo shell.CurrentDirectory = "%~dp0"
echo Set p = shell.Exec("node server.js"^)
echo Set out = fso.CreateTextFile("%PIDFILE%", True^)
echo out.WriteLine p.ProcessID
echo out.Close
echo Set log = fso.OpenTextFile("%LOGFILE%", 8, True^)
echo log.WriteLine "Server launcher started"
echo log.Close
echo Do While p.Status = 0
echo WScript.Sleep 1000
echo Loop
echo Set f = fso.GetFile("%PIDFILE%"^)
echo If fso.FileExists("%PIDFILE%"^) Then
echo   fso.DeleteFile "%PIDFILE%", True
echo End If
) > "%VBS%"

echo [INFO] Starting server in background...

start "" /min wscript.exe "%VBS%"

timeout /t 3 >nul

del "%VBS%" 2>nul

echo [SUCCESS] Server launch requested.
echo [INFO] PID file: server.pid
echo [INFO] Log file: server.log

exit /b 0
