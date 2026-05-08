$ErrorActionPreference = 'Continue'

# UTF-8 end-to-end (same fix as fe-auto-cycle — without this PS5.1 defaults to UTF-16 LE)
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::InputEncoding  = [System.Text.UTF8Encoding]::new($false)
$PSDefaultParameterValues['Out-File:Encoding']    = 'utf8'
$PSDefaultParameterValues['Tee-Object:Encoding']  = 'utf8'
$PSDefaultParameterValues['Set-Content:Encoding'] = 'utf8'
$PSDefaultParameterValues['Add-Content:Encoding'] = 'utf8'

$Repo       = 'C:\Users\DESKTOP\cupix-log-dashboard'
$PromptFile = Join-Path $Repo 'scripts\dev-check-prompt.md'
$LogDir     = Join-Path $Repo 'scripts\logs'
$Stamp      = Get-Date -Format 'yyyyMMdd-HHmmss'
$LogFile    = Join-Path $LogDir "dev-check-$Stamp.log"

if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Path $LogDir | Out-Null }

"=== Dev Check start $(Get-Date -Format 'o') ===" | Out-File -FilePath $LogFile -Encoding utf8

Set-Location $Repo

$Prompt = Get-Content -Raw -Path $PromptFile

try {
    $Prompt | & claude `
        -p `
        --model claude-sonnet-4-6 `
        --dangerously-skip-permissions `
        --output-format text 2>&1 | Tee-Object -FilePath $LogFile -Append
} catch {
    "ERROR: $_" | Out-File -FilePath $LogFile -Append -Encoding utf8
}

"=== Dev Check end $(Get-Date -Format 'o') ===" | Out-File -FilePath $LogFile -Append -Encoding utf8

Write-Host "Log: $LogFile"
