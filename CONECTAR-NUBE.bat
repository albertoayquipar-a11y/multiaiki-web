@echo off
chcp 65001 >nul
title Conectar la web con Supabase
cd /d "%~dp0"
node conectar-nube.js
echo.
pause
