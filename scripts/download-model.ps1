<#
  Descarga el GGUF UD-IQ3_XXS de Qwen4-35B-A3B (~28.7 GB) + proyector de visión.
  Reanudable: si se corta, vuelve a ejecutarlo.
#>
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$dir  = Join-Path $root "models\Qwen4-35B-A3B-GGUF"
New-Item -ItemType Directory -Force -Path $dir | Out-Null

Write-Host "Descargando UD-IQ3_XXS (~28.7 GB) en $dir" -ForegroundColor Cyan
hf download unsloth/Qwen4-35B-A3B-GGUF --include "UD-IQ3_XXS/*" --local-dir $dir

Write-Host "Descargando proyector de visión (~0.6 GB)" -ForegroundColor Cyan
hf download unsloth/Qwen4-35B-A3B-GGUF --include "mmproj-BF16.gguf" --local-dir $dir

Write-Host ""
Get-ChildItem $dir -Recurse -File |
    Select-Object @{n = 'GB'; e = { [math]::Round($_.Length / 1GB, 2) } }, FullName |
    Format-Table -AutoSize
