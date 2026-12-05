# PROGRESS

_Actualizar al cerrar cada sesión. Es la memoria entre sesiones._

## Estado
- Fecha: 2026-12-05
- Hito activo: **0 — Validar entorno**
- Servidor: aún no arrancado
- Modelo: `models/Qwen4-35B-A3B-GGUF` (UD-IQ3_XXS + mmproj-BF16)

## Hecho
- [x] llama.cpp b13004 instalado (Vulkan en WinGet + build CUDA 12.4 en `tools/llama-cuda`)
- [~] Descarga de Qwen4-35B-A3B UD-IQ3_XXS en curso (~28.7 GB; mmproj ya está)
- [x] Esqueleto de trabajo (AGENTS/PLAN/PROGRESS/docs/tasks/scripts)

## Siguiente
- [ ] 0.1 Arrancar el servidor y probar `/v1/models`

## Mediciones
| Fecha | Ctx | Prefill tok/s | Decode tok/s | Notas |
|---|---|---|---|---|

## Dudas abiertas
- ¿Qué proyecto real vamos a construir? (nombre, alcance, stack)

## Decisiones
- ADR-0001: trabajar con estado externalizado y tareas de un commit → `docs/adr/`
