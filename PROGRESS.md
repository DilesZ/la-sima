# PROGRESS

_Actualizar al cerrar cada sesión. Es la memoria entre sesiones._

## Estado
- Fecha: 2026-12-05
- Hito activo: **1 — El último humano**
- Servidor: arriba en `http://127.0.0.1:8080/v1`, alias `qwen4-35b-a3b`, 32K
- Modelo: `models/Qwen4-35B-A3B-GGUF` (UD-IQ3_XXS + mmproj-BF16)
- App: `app/` — MVP jugable. `npm run dev` en `http://localhost:5173`

## Hecho
- [x] 0.1 Servidor arriba; `/v1/models` responde y un chat devuelve texto
- [x] 0.3 Proyecto definido: "El último humano" → `docs/ARCHITECTURE.md`
- [x] 0.4 Comandos build/test/lint documentados en `AGENTS.md`
- [x] 1.1 Toolchain: Vite 8 + React 19 + TS + Tailwind 4 + Vitest
- [x] 1.2 Contrato de contenido + validador (12 posts, 6 humanos de ejemplo)
- [x] 1.3 Tokens de diseño: negro, verde ácido, serif editorial, mono para metadata
- [x] 1.4 `score`, `share`, `storage`, carga del día (19 tests)
- [x] 1.5–1.8 Feed, voto, revelación con pistas, rangos y grid compartible
- [x] 1.9 Persistencia del día y racha (recargar no permite repetir)
- [x] Verificado en navegador: 12 posts → marcar → enviar → 6/12 Observador →
      grid → "copiado ✓". Sin errores de consola.
- [x] ADR-0002: estático, sin backend, Cloudflare Pages

## Siguiente
- [ ] 0.2 Medir prefill/decode reales con `scripts/bench.ps1`
- [ ] 1.10 Pipeline de generación con Qwen4 (7 días)
- [ ] 1.11 SEO/meta/OG + deploy en Cloudflare Pages
- [ ] 1.12 Pulido móvil y accesibilidad
- [ ] 1.13 E2E con Playwright

## Mediciones
| Fecha | Ctx | Prefill tok/s | Decode tok/s | Notas |
|---|---|---|---|---|
| 2026-12-05 | 32768 | 29,4* | 29,1 | 16 tokens, MTP. Prefill dominado por overhead; bench real pendiente (0.2) |

| Build | JS | CSS | Tests |
|---|---|---|---|
| prod | 235 KB (74,8 KB gzip) | 15,9 KB (4,1 KB gzip) | 22 verdes |

## Dudas abiertas
- **Cuello de botella = contenido.** ¿Qwen4 redacta también los posts "humanos"
  o los escribe/edita una persona? Un modelo imitando humanidad puede oler a IA.
  Propuesta: Qwen4 genera los agentes; los humanos se escriben/curan a mano.
- Nombre definitivo y dominio. Provisional: "El último humano" /
  `elultimohumano.pages.dev` (la URL del share es un placeholder).
- ¿Rango por puntuación o percentil? Sin backend no hay percentil real → rangos.

## Decisiones
- ADR-0001: estado externalizado y tareas de un commit
- ADR-0002: sitio estático, contenido horneado, hosting gratuito
