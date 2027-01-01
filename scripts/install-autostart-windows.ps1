# Skyline — install as a 24/7 logon service + taskbar app on Windows.
# Run in PowerShell from the repo folder:
#   powershell -ExecutionPolicy Bypass -File .\scripts\install-autostart-windows.ps1
# No employer/IT approval involved: runs locally, connects to Microsoft with
# his own account (personal Microsoft account = zero employer approval).
$ErrorActionPreference = "Stop"
$Repo = Split-Path -Parent $PSScriptRoot
Set-Location $Repo

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node 22+ not found. Install from https://nodejs.org then re-run this script."
}
if (-not (Test-Path ".next\BUILD_ID")) {
  npm install
  npm run build
}
$env:PORT = "3100"; $env:APP_URL = "http://localhost:3100"

# 1) Start at every logon, restart on crash (hidden window via node directly)
$StartCmd = "$Repo\scripts\start-local.cmd"
$Action  = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$StartCmd`"" -WorkingDirectory $Repo
$Trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName "Skyline 24x7" -Action $Action -Trigger $Trigger -Settings $Settings -Force | Out-Null
Write-Host "Scheduled task 'Skyline 24x7' installed (starts at logon, restarts if it crashes)."

# 2) Taskbar app shortcut: Edge app-mode window pinned by right-click > Pin to taskbar
$Edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $Edge)) { $Edge = "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" }
if (Test-Path $Edge) {
  $Wsh = New-Object -ComObject WScript.Shell
  $Lnk = $Wsh.CreateShortcut("$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Skyline.lnk")
  $Lnk.TargetPath = $Edge
  $Lnk.Arguments = "--app=http://localhost:3100 --window-size=1280,900"
  $Lnk.WorkingDirectory = $Repo
  $Lnk.Description = "Skyline — Read the skyline. Run the meeting."
  $Lnk.Save()
  $Dsk = $Wsh.CreateShortcut("$env:USERPROFILE\Desktop\Skyline.lnk")
  $Dsk.TargetPath = $Edge
  $Dsk.Arguments = "--app=http://localhost:3100 --window-size=1280,900"
  $Dsk.WorkingDirectory = $Repo
  $Dsk.Description = "Skyline — Read the skyline. Run the meeting."
  $Dsk.Save()
  Write-Host "Created 'Skyline' app shortcuts (Start menu + Desktop). Pin the Desktop one: right-click -> Pin to taskbar."
} else {
  Write-Host "Microsoft Edge not found; open http://localhost:3100 in Chrome/Edge and use Install app instead."
}

# 3) Start it now
Start-Process -FilePath "cmd.exe" -ArgumentList "/c `"$StartCmd`"" -WorkingDirectory $Repo -WindowStyle Minimized
Start-Sleep -Seconds 4
try {
  $h = Invoke-RestMethod -Uri "http://localhost:3100/api/health" -TimeoutSec 10
  Write-Host "Skyline is running 24/7 at http://localhost:3100  (app=$($h.app))"
} catch {
  Write-Host "Installed. If it is not answering yet, give the first build a minute, then open http://localhost:3100"
}
