<#
.SYNOPSIS
  Inspeciona de forma segura os projetos locais do Matheus:
  - E:\F1 - Programa (detecta launcher/exe, texto explicativo e estrutura)
  - E:\Mecatron\MecatronApp (detecta executável, .sln/.csproj e estrutura SEM ler arquivos .bin)
  Gera scripts/local-projects-report.json para o Claude Code e o Google Antigravity lerem.
#>

$ErrorActionPreference = "SilentlyContinue"
$report = [ordered]@{
    generatedAt = (Get-Date).ToString("o")
    projects = @()
}

function Inspect-Folder {
    param(
        [string]$Name,
        [string]$FolderPath
    )

    if (-not (Test-Path $FolderPath)) {
        return [ordered]@{
            name = $Name
            path = $FolderPath
            exists = $false
            note = "Pasta não encontrada neste disco/máquina."
        }
    }

    $launchers = Get-ChildItem -Path $FolderPath -Recurse -Depth 3 -Include "*.exe","*.bat","*.cmd","*.ps1" |
        Where-Object { $_.FullName -notmatch "\\obj\\|\\node_modules\\|\\.git\\" } |
        Select-Object -First 15 -ExpandProperty FullName

    $docs = Get-ChildItem -Path $FolderPath -Recurse -Depth 2 -Include "*.txt","*.md" |
        Where-Object { $_.FullName -notmatch "\\node_modules\\|\\bin\\|\\obj\\" } |
        Select-Object -First 10

    $docSnippets = @()
    foreach ($doc in $docs) {
        $content = Get-Content -Path $doc.FullName -Raw -Encoding UTF8
        if ($content.Length -gt 3500) { $content = $content.Substring(0, 3500) + "`n...[truncado]" }
        $docSnippets += [ordered]@{
            file = $doc.FullName
            content = $content
        }
    }

    $projectFiles = Get-ChildItem -Path $FolderPath -Recurse -Depth 3 -Include "*.sln","*.csproj","package.json" |
        Where-Object { $_.FullName -notmatch "\\node_modules\\" } |
        Select-Object -First 15 -ExpandProperty FullName

    return [ordered]@{
        name = $Name
        path = $FolderPath
        exists = $true
        launchersAndExes = $launchers
        projectFiles = $projectFiles
        documentation = $docSnippets
        securityNote = "Arquivos .bin são ignorados propositalmente para evitar exposição de dados sensíveis."
    }
}

$report.projects += Inspect-Folder -Name "F1 Telemetry" -FolderPath "E:\F1 - Programa"
$report.projects += Inspect-Folder -Name "MecatronApp" -FolderPath "E:\Mecatron\MecatronApp"

$outFile = Join-Path $PSScriptRoot "local-projects-report.json"
$report | ConvertTo-Json -Depth 6 | Out-File -FilePath $outFile -Encoding UTF8
Write-Host ""
Write-Host "[OK] Relatorio dos projetos locais salvo em: $outFile" -ForegroundColor Cyan
