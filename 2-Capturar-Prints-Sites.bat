@echo off
chcp 65001 >nul
title Capturar Prints dos 3 Sites em Producao (Playwright)
cd /d "%~dp0"

echo ====================================================================
echo   CAPTURA AUTOMATICA DE PRINTS (DESKTOP + MOBILE) E METADADOS
echo   Sites: Convite Facil | DelaLume | Moldevo 3D
echo ====================================================================
echo.

if not exist "node_modules\playwright" (
    echo [INFO] Instalando Playwright + Chromium na primeira execucao...
    call npm install --save-dev playwright
    call npx playwright install chromium
)

call node scripts\capture-sites.mjs
echo.
echo [PRONTO] Confira as imagens em public\assets\projects\
echo          e os metadados extraidos em scripts\sites-snapshot.json
pause
