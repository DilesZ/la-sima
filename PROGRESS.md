# PROGRESS

_Actualizar al cerrar cada sesión. Es la memoria entre sesiones._

## Estado
- Fecha: 2026-12-05
- Hito activo: **1 — El último humano**
- Servidor: arriba en `http://127.0.0.1:8080/v1`, alias `qwen4-35b-a3b`, 32K
- Modelo: `models/Qwen4-35B-A3B-GGUF` (UD-IQ3_XXS + mmproj-BF16)
- App: `app/` (Vite 8 + React 19 + TS + Tailwind v4 + Vitest)

## Hecho
- [x] 0.1 Servidor arriba; `/v1/models` responde y un chat devuelve texto
- [x] 0.3 Proyecto definido: "El último humano" → `docs/ARCHITECTURE.md`
- [x] 0.4 Comandos build/test/lint documentados en `AGENTS.md`
- [x] 1.1 Toolchain: `npm test` (2 tests) y `npm run build` (69,8 KB gzip)
- [x] ADR-0002: sitio estático, sin backend, Cloudflare Pages

## Siguiente
- [ ] 0.2 Medir prefill/decode reales con `scripts/bench.ps1`
- [ ] 1.2 Contrato de contenido + validador (`npm run content:check`)

## Mediciones
| Fecha | Ctx | Prefill tok/s | Decode tok/s | Notas |
|---|---|---|---|---|
| 2026-12-05 | 32768 | 29,4* | 29,1 | 16 tokens, MTP. El prefill está dominado por overhead; bench real pendiente (0.2) |

## Dudas abiertas
- ¿Cuántos posts humanos por día? Propuesta: 4–6 de 12.
- ¿Rango por puntuación o percentil? Sin backend no hay percentil real → usar
  rangos honestos ("observador", "detector", "último humano").

## Decisiones
- ADR-0001: estado externalizado y tareas de un commit
- ADR-0002: sitio estático, contenido horneado, hosting gratuito
