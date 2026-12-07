@echo off
rem Opens the Game Night design previews in your browser.
rem Close this window when you're done; that stops the preview server.
cd /d "%~dp0"
start "" http://localhost:3017/design/
node serve.mjs
