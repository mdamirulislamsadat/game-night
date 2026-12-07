@echo off
rem Starts Game Night on this laptop and opens it in the browser.
rem Keep this window open while you play. To stop: close it or run stop.bat.
cd /d "%~dp0"
title Game Night server
start "" http://localhost:3000
node platform\server\relay.js
pause
