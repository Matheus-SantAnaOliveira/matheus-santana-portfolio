@echo off
chcp 65001 >nul
title Sincronizar Skills (Claude Code -> Google Antigravity)
cd /d "%~dp0"

echo ====================================================================
echo   SINCRONIZADOR DE SKILLS (.claude\skills -> .agent\skills)
echo ====================================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$src = Join-Path (Get-Location) '.claude\skills';" ^
  "$dst = Join-Path (Get-Location) '.agent\skills';" ^
  "$cmd = Join-Path (Get-Location) '.claude\commands';" ^
  "$copied = 0; $claudeFound = 0; $cmdFound = 0;" ^
  "Get-ChildItem -Path $src -Directory | ForEach-Object {" ^
  "  $files = Get-ChildItem -Path $_.FullName -File -Recurse | Where-Object { $_.Name -ne 'COLOQUE-SKILL-AQUI.txt' };" ^
  "  if ($files.Count -gt 0) {" ^
  "    $claudeFound++;" ^
  "    if ($_.Name -ne 'extrair-design-system-claude-code') {" ^
  "      $targetDir = Join-Path $dst $_.Name;" ^
  "      New-Item -ItemType Directory -Force -Path $targetDir | Out-Null;" ^
  "      Copy-Item -Path (Join-Path $_.FullName '*') -Destination $targetDir -Recurse -Force -Exclude 'COLOQUE-SKILL-AQUI.txt';" ^
  "      $copied++;" ^
  "    }" ^
  "  }" ^
  "};" ^
  "if (Test-Path $cmd) { $cmdFound = (Get-ChildItem -Path $cmd -Filter '*.md').Count };" ^
  "$agOnly = (Get-ChildItem -Path (Join-Path $dst 'extrair-design-system-antigravity') -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -ne 'COLOQUE-SKILL-AQUI.txt' }).Count;" ^
  "Write-Host ('[Claude Code] Skills prontas em .claude\skills\   : ' + $claudeFound) -ForegroundColor Cyan;" ^
  "Write-Host ('[Claude Code] Slash commands em .claude\commands\ : ' + $cmdFound) -ForegroundColor Cyan;" ^
  "Write-Host ('[Antigravity] Skills espelhadas para .agent\skills\: ' + $copied) -ForegroundColor Green;" ^
  "Write-Host ('[Antigravity] Skill exclusiva Antigravity (arquivos): ' + $agOnly) -ForegroundColor Green;" ^
  "Write-Host '';" ^
  "if ($claudeFound -eq 0 -and $cmdFound -eq 0) { Write-Host '[DICA] Ainda nao ha arquivos SKILL.md colados. Veja .claude\skills\MANIFEST-SKILLS.md' -ForegroundColor Yellow }"

echo.
pause
