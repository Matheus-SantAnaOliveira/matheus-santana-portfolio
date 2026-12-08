@echo off
chcp 65001 >nul
title Matheus Sant Ana - Launcher de Projetos Locais & Sites

:MENU
cls
echo ====================================================================
echo   MATHEUS SANT ANA - LAUNCHER DE PROJETOS LOCAIS E SITES NO AR
echo ====================================================================
echo.
echo   [1] Abrir/Executar F1 Telemetry (E:\F1 - Programa)
echo   [2] Abrir/Executar MecatronApp  (E:\Mecatron\MecatronApp)
echo   [3] Abrir os 3 sites em producao no navegador
echo   [4] Gerar relatorio tecnico dos projetos locais (para Claude/Antigravity)
echo   [5] Abrir TODAS as pastas e projetos de uma vez
echo   [0] Sair
echo.
set /p OPCAO=Escolha uma opcao: 

if "%OPCAO%"=="1" goto RUN_F1
if "%OPCAO%"=="2" goto RUN_MECATRON
if "%OPCAO%"=="3" goto OPEN_SITES
if "%OPCAO%"=="4" goto INSPECT_LOCAL
if "%OPCAO%"=="5" goto RUN_ALL
if "%OPCAO%"=="0" exit /b
goto MENU

:RUN_F1
echo.
echo [F1 Telemetry] Procurando launcher em "E:\F1 - Programa"...
if not exist "E:\F1 - Programa" (
    echo [AVISO] Pasta E:\F1 - Programa nao encontrada!
    pause
    goto MENU
)
start "" explorer "E:\F1 - Programa"
powershell -NoProfile -Command "$p='E:\F1 - Programa'; $f=Get-ChildItem $p -File | Where-Object { $_.Name -match 'launch|start|run|f1' -and $_.Extension -in '.exe','.bat','.cmd','.ps1' } | Select-Object -First 1; if(-not $f){ $f=Get-ChildItem $p -Recurse -Depth 2 -Include '*.exe','*.bat' | Select-Object -First 1 }; if($f){ Write-Host 'Executando:' $f.FullName; Start-Process -FilePath $f.FullName -WorkingDirectory $f.DirectoryName } else { Write-Host 'Nenhum executavel encontrado automaticamente; pasta aberta no Explorer.' }"
pause
goto MENU

:RUN_MECATRON
echo.
echo [MecatronApp] Procurando executavel em "E:\Mecatron\MecatronApp"...
if not exist "E:\Mecatron\MecatronApp" (
    echo [AVISO] Pasta E:\Mecatron\MecatronApp nao encontrada!
    pause
    goto MENU
)
start "" explorer "E:\Mecatron\MecatronApp"
powershell -NoProfile -Command "$p='E:\Mecatron\MecatronApp'; $f=Get-ChildItem $p -Recurse -Depth 4 -Filter '*.exe' | Where-Object { $_.FullName -notmatch '\\obj\\' -and $_.Name -notmatch 'vshost' } | Sort-Object LastWriteTime -Descending | Select-Object -First 1; if($f){ Write-Host 'Executando:' $f.FullName; Start-Process -FilePath $f.FullName -WorkingDirectory $f.DirectoryName } else { $sln=Get-ChildItem $p -Recurse -Depth 2 -Filter '*.sln' | Select-Object -First 1; if($sln){ Write-Host 'Abrindo Solution:' $sln.FullName; Start-Process $sln.FullName } else { Write-Host 'Pasta aberta no Explorer.' } }"
pause
goto MENU

:OPEN_SITES
echo.
echo Abrindo os 3 sites em producao...
start "" "https://convitefacilapp.com.br/"
start "" "https://delalume.web.app/"
start "" "https://moldevo3d.web.app/"
pause
goto MENU

:INSPECT_LOCAL
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\inspect-local-projects.ps1"
pause
goto MENU

:RUN_ALL
call :OPEN_SITES_SILENT
if exist "E:\F1 - Programa" start "" explorer "E:\F1 - Programa"
if exist "E:\Mecatron\MecatronApp" start "" explorer "E:\Mecatron\MecatronApp"
powershell -ExecutionPolicy Bypass -File "%~dp0scripts\inspect-local-projects.ps1"
pause
goto MENU

:OPEN_SITES_SILENT
start "" "https://convitefacilapp.com.br/"
start "" "https://delalume.web.app/"
start "" "https://moldevo3d.web.app/"
exit /b
