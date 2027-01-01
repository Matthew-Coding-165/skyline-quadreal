@echo off
REM Skyline — local 24/7 server (Windows). Double-click to run manually;
REM scripts\install-autostart-windows.ps1 registers it to start at every logon.
setlocal
cd /d "%~dp0.."
set PORT=3100
set APP_URL=http://localhost:3100
where npm >nul 2>&1
if errorlevel 1 (
  echo Node 22+ not found. Install from https://nodejs.org then re-run.
  pause
  exit /b 1
)
if not exist ".next\BUILD_ID" (
  call npm install
  call npm run build
)
echo Skyline running at http://localhost:3100  (close this window to stop)
call npm run start -- -p 3100
