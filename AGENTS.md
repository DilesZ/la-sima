# AGENTS.md — Contrato de trabajo

Este repo se trabaja con **Qwen4-35B-A3B** local (llama.cpp). La ventana es 64K y
es cara: el prefill va a ~80–120 tok/s. **El proyecto no cabe en el contexto.**
El proyecto vive en git, en los tests y en estos archivos, no en el chat.

## Entorno
- GPU: RTX 3060 12 GB (CUDA0). La iGPU AMD se ignora.
- RAM: 32 GB DDR5-6000. Un solo GPU: **no lances agentes en paralelo**.
- Servidor: `http://127.0.0.1:8080/v1`, alias `qwen4-35b-a3b`.
- Arranque: `.\scripts\start-qwen4.cmd` (el `.ps1` directo está bloqueado por la
  política de ejecución de Windows).

## Protocolo de sesión (obligatorio)
1. Lee `PROGRESS.md` y `PLAN.md`.
2. Elige **una** tarea `[ ]` del hito activo. No inventes tareas.
3. Lee solo los archivos del brief. Usa `rg` para localizar; no leas el repo.
4. Implementa el cambio mínimo que cumple el criterio de aceptación.
5. Ejecuta el comando de verificación. Si falla, corrige. Máximo 3 intentos.
6. Actualiza `PROGRESS.md` (hecho / siguiente / mediciones / dudas) y marca la tarea.
7. Si tomaste una decisión de arquitectura, escribe un ADR en `docs/adr/`.

## Reglas duras
- Una tarea = 1 commit, **≤5 archivos, ≤400 líneas**, 1 comando de test.
- Nunca leas un archivo entero si puedes leer ±40 líneas alrededor del símbolo.
- Nunca pegues logs completos: `... | Select-Object -Last 30`.
- Sin dependencias nuevas sin ADR.
- No refactorices "de paso": anótalo en `PROGRESS.md`.
- Si el brief es ambiguo, **para y pregunta**. No adivines.
- Entrega diffs, no ensayos.

## Comandos
Todo lo de la app se ejecuta desde `app/`.

- Servidor: `.\scripts\start-qwen4.cmd` (añade `-Reasoning off` para respuestas rápidas)
- Dev: `npm run dev`
- Test: `npm test`
- Build: `npm run build`
- Lint: `npm run lint` (= `tsc --noEmit`)
- Validar contenido: `npm run content:check`
- Generar contenido: `npm run content:gen`

Si PowerShell bloquea `npm.ps1`, usa `cmd /c "npm ..."` o el `.cmd`.

## Presupuesto de contexto por tarea
| Parte | Tokens |
|---|---|
| AGENTS.md | ≤1.500 |
| Brief de tarea | ≤500 |
| Código relevante | ≤8.000 |
| Salida de test | ≤1.000 |
| Resto (razonar + responder) | ~40.000 |

Si algo no cabe, no lo metas: pártelo en otra tarea.
