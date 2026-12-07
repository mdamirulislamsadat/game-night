@echo off
rem Makes the narrator from your recorded takes: trims the noises at the start and end,
rem shortens long gaps, and makes your voice deep, dark and calm. Only new or
rem re-recorded lines are made. Works with Smart App Control on. Created by S.A.D.A.T.
title Make my narrator voice
cd /d "C:\Users\sadat\.gametools\voice-vc"
set PYTHONIOENCODING=utf-8
venv\Scripts\python.exe myvoice.py
echo.
pause
