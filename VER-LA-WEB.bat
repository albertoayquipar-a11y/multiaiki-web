@echo off
chcp 65001 >nul
title Web de Multi/ATE  -  http://localhost:4600
cd /d "%~dp0"
start "" http://localhost:4600
node servidor.js
pause
