# Richtet React-Lib für die Entwicklung ein: installiert die pnpm-Pakete aus pnpm-lock.yaml.
# Aufruf: .\setup.ps1
# Voraussetzung: Node.js und pnpm. Die Werkzeuge installiert Tools\Setup-Python (install-tools.ps1 oder Setup-Assistent).
# Das Skript klont nichts, installiert keine Werkzeuge und braucht keine Adminrechte.
$ErrorActionPreference = "Stop"

function Invoke-Native {
    param([string]$Command, [string[]]$Arguments)
    # Out-Host verhindert, dass die Ausgabe des Programms in den Rückgabewert der aufrufenden Funktion gelangt.
    & $Command @Arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "$Command ist mit Exit-Code $LASTEXITCODE fehlgeschlagen." }
}

# JavaScript-Pakete kommen ausschließlich über pnpm; die Version steht im packageManager-Feld der package.json.
function Install-PnpmPackages {
    param([string]$Directory)
    # Fehlt einer der beiden Namen, wirft Get-Command unter ErrorActionPreference Stop, obwohl der andere gefunden wird.
    $pnpmCommand = Get-Command pnpm.cmd, pnpm.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (!$pnpmCommand) { throw "pnpm fehlt. Die Werkzeuge installiert Tools\Setup-Python (install-tools.ps1 oder Setup-Assistent)." }
    Push-Location -LiteralPath $Directory
    try { Invoke-Native $pnpmCommand.Source @("install", "--frozen-lockfile") } finally { Pop-Location }
}

Install-PnpmPackages $PSScriptRoot
Write-Host "Einrichtung abgeschlossen. Tests: pnpm test"
