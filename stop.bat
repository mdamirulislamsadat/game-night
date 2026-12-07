@echo off
rem Stops the Game Night server if it is running anywhere on this laptop.
powershell -NoProfile -Command "$p = Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match 'relay\.js' }; if ($p) { $p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }; Write-Host 'Game Night server stopped.' } else { Write-Host 'Game Night was not running.' }"
ping -n 3 127.0.0.1 >nul
