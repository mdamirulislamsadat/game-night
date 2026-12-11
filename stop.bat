@echo off
rem Stops the Game Night server (the one on port 3000). Test servers on other ports are left alone.
powershell -NoProfile -Command "$ids = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; $p = $ids | ForEach-Object { Get-CimInstance Win32_Process -Filter ('ProcessId=' + $_) } | Where-Object { $_.Name -eq 'node.exe' }; if ($p) { $p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }; Write-Host 'Game Night server stopped.' } else { Write-Host 'Game Night was not running.' }"
ping -n 3 127.0.0.1 >nul
