@echo off
chcp 65001 >nul
title Claude Code - Portfolio Matheus Sant Ana
cd /d "%~dp0"

echo ====================================================================
echo   ABRINDO CLAUDE CODE NA PASTA DO PORTFOLIO
echo   Dica: Cole o conteudo de prompts\01-PROMPT-MESTRE-CLAUDE-CODE.md
echo ====================================================================
echo.
where claude >nul 2>&1
if errorlevel 1 (
    echo [AVISO] Comando "claude" nao encontrado no PATH.
    echo Abra seu terminal onde o Claude Code esta instalado nesta pasta:
    echo %~dp0
    cmd /k
) else (
    claude
)
