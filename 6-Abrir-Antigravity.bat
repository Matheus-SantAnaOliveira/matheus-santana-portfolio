@echo off
chcp 65001 >nul
title Google Antigravity - Portfolio Matheus Sant Ana
cd /d "%~dp0"

echo ====================================================================
echo   ABRINDO GOOGLE ANTIGRAVITY NA PASTA DO PORTFOLIO
echo   Dica: Cole o conteudo de prompts\02-PROMPT-MESTRE-ANTIGRAVITY.md
echo ====================================================================
echo.
where antigravity >nul 2>&1
if errorlevel 1 (
    echo [INFO] Comando "antigravity" nao encontrado no PATH.
    echo Abrindo a pasta do projeto para voce abrir direto no Google Antigravity...
    start "" explorer "%~dp0"
    start "" notepad "%~dp0prompts\02-PROMPT-MESTRE-ANTIGRAVITY.md"
    pause
) else (
    antigravity "%~dp0"
)
