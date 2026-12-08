@echo off
chcp 65001 >nul
title Build Estatico + Deploy Firebase Hosting (Spark)
cd /d "%~dp0"

echo ====================================================================
echo   BUILD ESTATICO NEXT.JS (/out) + DEPLOY FIREBASE HOSTING
echo ====================================================================
echo.
echo [1/2] Gerando build estatico...
call npm run build
if errorlevel 1 (
    echo [ERRO] Falha no build. Corrija os erros acima antes do deploy.
    pause
    exit /b 1
)

echo.
echo [2/2] Enviando pasta /out para o Firebase Hosting...
echo (Certifique-se de ter configurado o ID do projeto em .firebaserc)
call firebase deploy --only hosting
pause
