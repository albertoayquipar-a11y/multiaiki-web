@echo off
title Fotos de la web MULTIAIKI
cd /d "%~dp0"

if not exist "fotos" mkdir "fotos"

echo.
echo   Abriendo la carpeta de las fotos...
echo   Copia ahi tus fotos y cierra el explorador cuando termines.
echo.
start "" "%~dp0fotos"

echo   Cuando ya hayas copiado las fotos, presiona una tecla.
pause > nul

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0acomodar-fotos.ps1"

echo.
pause
