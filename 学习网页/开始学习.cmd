@echo off
title Learning web
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher "py" was not found. Install Python, then try again.
  pause
  exit /b 1
)
py -3 "%~dp0serve.py"
if errorlevel 1 pause
