<#
  Arranca Qwen4-35B-A3B (UD-IQ3_XXS) como servidor OpenAI-compatible.

  Ejemplos:
    .\scripts\start-qwen4.ps1                     # thinking auto, 64K
    .\scripts\start-qwen4.ps1 -Reasoning off     # respuestas rápidas
    .\scripts\start-qwen4.ps1 -Ctx 32768         # menos KV, más margen
    .\scripts\start-qwen4.ps1 -Vulkan            # backend Vulkan (winget)
    .\scripts\start-qwen4.ps1 -CpuOnly           # sin GPU, para depurar
#>
param(
    [ValidateSet("on", "off", "auto")]
    [string]$Reasoning = "auto",
    [int]$Ctx = 65536,
    [int]$CpuMoe = 19,
    [int]$Port = 8080,
    [switch]$Vulkan,
    [switch]$CpuOnly
)

$ErrorActionPreference = "Stop"

$root      = Split-Path -Parent $PSScriptRoot
$modelDir  = Join-Path $root "models\Qwen4-35B-A3B-GGUF"
$shardDir  = Join-Path $modelDir "UD-IQ3_XXS"
$mmproj    = Join-Path $modelDir "mmproj-BF16.gguf"

if (-not (Test-Path $mmproj)) {
    throw "Falta el proyector de visión: $mmproj  ->  ejecuta .\scripts\download-model.ps1"
}

$model = Get-ChildItem $shardDir -Filter "*-00001-of-*.gguf" -ErrorAction SilentlyContinue |
    Select-Object -First 1
if (-not $model) {
    throw "Falta el GGUF en $shardDir  ->  ejecuta .\scripts\download-model.ps1"
}

$cudaExe   = Join-Path $root "tools\llama-cuda\llama-server.exe"
$vulkanExe = Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages\ggml.llamacpp_Microsoft.Winget.Source_8wekyb3d8bbwe\llama-server.exe"

$useVulkan = $Vulkan -or (-not (Test-Path $cudaExe))
$exe = if ($useVulkan) { $vulkanExe } else { $cudaExe }
if (-not (Test-Path $exe)) {
    throw "No encuentro llama-server.exe (ni CUDA ni Vulkan)."
}

$ngl = if ($CpuOnly) { 0 } else { 99 }

# Muestreo distinto según modo thinking (recomendado por Qwen).
$sampling = if ($Reasoning -eq "off") {
    @("--temp", "0.7", "--top-p", "0.8", "--top-k", "20", "--min-p", "0.0", "--presence-penalty", "1.5")
} else {
    @("--temp", "1.0", "--top-p", "0.95", "--top-k", "20", "--min-p", "0.0")
}

$slotDir = Join-Path $root "cache\slots"
New-Item -ItemType Directory -Force -Path $slotDir | Out-Null

$serverArgs = @(
    "-m", $model.FullName
    "--mmproj", $mmproj
    "-ngl", "$ngl"
    "--n-cpu-moe", "$CpuMoe"
    "-fa", "on"
    "-c", "$Ctx"
    "-ctk", "q8_0"
    "-ctv", "q8_0"
    "--cache-reuse", "256"
    "--spec-type", "draft-mtp"
    "--spec-draft-n-max", "2"
    "--load-mode", "mmap"
    "--lazy-mode", "on"
    "-ot", "per_layer_token_embd=CPU"
    "-a", "qwen4-35b-a3b"
    "--host", "127.0.0.1"
    "--port", "$Port"
    "-np", "1"
    "--reasoning", $Reasoning
    "--slot-save-path", $slotDir
) + $sampling

# El build Vulkan ve también la iGPU AMD: hay que fijar la 3060.
if ($useVulkan -and -not $CpuOnly) {
    $serverArgs += @("--device", "Vulkan0")
}

Write-Host ""
Write-Host "  Qwen4-35B-A3B  ->  http://127.0.0.1:$Port/v1" -ForegroundColor Cyan
Write-Host "  alias: qwen4-35b-a3b | ctx: $Ctx | n-cpu-moe: $CpuMoe | thinking: $Reasoning" -ForegroundColor DarkGray
Write-Host "  Ctrl+C para parar" -ForegroundColor DarkGray
Write-Host ""

& $exe @serverArgs
