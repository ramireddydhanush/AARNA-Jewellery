@echo off
cd /d "%~dp0"
start "AARNA Server" cmd /k node server.js
timeout /t 3 >nul
start http://localhost:3000