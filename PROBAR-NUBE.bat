@echo off
chcp 65001 >nul
title Revisar la nube de la web
cd /d "%~dp0"
node probar-nube.js
echo.
pause
