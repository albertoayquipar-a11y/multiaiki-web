@echo off
title Subir las fotos de la web MULTIAIKI
cd /d "%~dp0"

rem  Igual que PONER-FOTOS.bat, pero sin abrir la carpeta primero:
rem  este es para cuando YA estas parado en la carpeta de fotos.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0acomodar-fotos.ps1"

echo.
pause
