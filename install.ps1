<#
  Amethyst for foobar2000 - installer
  by brandon6475 - https://github.com/brandon6475
  Copies the "amethyst" script folder into your foobar2000 profile.
  Nothing else in your profile is changed.

  Usage:
    Right-click install.ps1 > Run with PowerShell
    or: powershell -ExecutionPolicy Bypass -File install.ps1 [-ProfilePath "D:\foobar2000\profile"]
#>
param([string]$ProfilePath)

$ErrorActionPreference = 'Stop'
$Src = Join-Path $PSScriptRoot 'amethyst'

if (-not $ProfilePath) { $ProfilePath = Join-Path $env:APPDATA 'foobar2000-v2' }
if (-not (Test-Path $ProfilePath)) {
	Write-Host "No foobar2000 profile found at $ProfilePath" -ForegroundColor Yellow
	Write-Host 'Run foobar2000 once first, or pass -ProfilePath for a portable install.'
	exit 1
}

$Dest = Join-Path $ProfilePath 'amethyst'
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
Copy-Item -Path (Join-Path $Src '*.js') -Destination $Dest -Force

Write-Host "Installed to $Dest" -ForegroundColor Green
Write-Host 'Next: follow docs\SETUP.md to build the layout.'
