<#
  Mide prefill y decode contra el servidor local (tarea 0.2).
  Usa los `timings` que devuelve llama.cpp.

    .\scripts\bench.ps1
    .\scripts\bench.ps1 -Port 8080
#>
param(
    [int]$Port = 8080,
    [int]$Tokens = 128
)

$ErrorActionPreference = "Stop"
$uri = "http://127.0.0.1:$Port/v1/chat/completions"

function Invoke-Bench {
    param([string]$Label, [string]$Prompt)

    $body = @{
        model       = "qwen4-35b-a3b"
        messages    = @(@{ role = "user"; content = $Prompt })
        max_tokens  = $Tokens
        temperature = 0
        stream      = $false
    } | ConvertTo-Json -Depth 6

    Write-Host "[$Label] enviando..." -ForegroundColor Cyan
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $r = Invoke-RestMethod -Uri $uri -Method Post -Body $body -ContentType "application/json" -TimeoutSec 1800
    $sw.Stop()

    [pscustomobject]@{
        Caso       = $Label
        Prompt_tok = [int]$r.timings.prompt_n
        Prefill    = [math]::Round($r.timings.prompt_per_second, 1)
        Decode     = [math]::Round($r.timings.predicted_per_second, 1)
        Total_s    = [math]::Round($sw.Elapsed.TotalSeconds, 1)
    }
}

$corto = "Explica en dos frases qué es un índice en una base de datos relacional."
# ~16K tokens aprox. (4 caracteres por token)
$largo = ("Contexto de prueba. " * 3800) + "`n`nResume el contexto anterior en una frase."

Invoke-Bench -Label "1K" -Prompt $corto | Format-Table -AutoSize
Invoke-Bench -Label "16K" -Prompt $largo | Format-Table -AutoSize
