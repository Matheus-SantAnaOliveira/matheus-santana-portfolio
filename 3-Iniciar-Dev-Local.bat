@echo off
chcp 65001 >nul
title Portfolio Matheus Sant Ana - Servidor Local Next.js
cd /d "%~dp0"

if not exist "node_modules" (
    echo [INFO] Instalando dependencias do projeto...
    call npm install
)

echo.
echo [INFO] Abrindo http://localhost:3000 no navegador...
start "" "http://localhost:3000"
call npm run dev
pause
