# PROGRESS

_Actualizar al cerrar cada sesión. Es la memoria entre sesiones._

## Estado
- Fecha: 2026-12-05
- Hito activo: **2 — La sima (roguelite de tragaperras)**
- Servidor: arriba en `http://127.0.0.1:8080/v1`, alias `qwen4-35b-a3b`, 32K
- Modelo: `models/Qwen4-35B-A3B-GGUF` (UD-IQ3_XXS + mmproj-BF16)
- App: `app/` — en transición del puzzle diario al roguelite
- Deploy: repo público en `https://github.com/DilesZ/la-sima`; Vercel pendiente
  (Root Directory = `app`)

## Verificación de Qwen4 (2026-12-05)
- JSON forzado por `json_schema`: **0 errores de parseo** en 4 tandas.
- Razonamiento desactivado (`enable_thinking: false`) obligatorio.
- Velocidad: 25–35 tok/s generando contenido; 47 tok/s escribiendo código.
- Tanda segura: **4–6 elementos**; 12 en una vez supera ~60 s (reloj, no modelo).
- Calidad: posts humanos con detalles concretos; roguelite evocador y balanceado;
  código TS correcto a la primera. **Usable para contenido y código.**

## Hecho
- [x] 0.1 Servidor arriba; `/v1/models` responde y un chat devuelve texto
- [x] 0.3 Proyecto definido → `docs/ARCHITECTURE.md`
- [x] 0.4 Comandos build/test/lint documentados en `AGENTS.md`
- [x] 1.1–1.9 Puzzle diario jugable (feed, voto, revelación, racha, share)
- [x] 2.1 Pivote a roguelite: ADR-0003 + Hito 2 en `PLAN.md`
- [x] 2.2 Motor puro: `resolveSpin`, `resolveTurn`, `resolveRead` + RNG semillado
- [x] 2.3 Run: salas, HP/oro, victoria/derrota
- [x] 2.4 Tienda y loadout (reel / heal / max-hp)
- [x] 2.5 Bestiario Qwen4 (8 encuentros 4/4 + 6 objetos), validador y
      `content:gen:rogue` en tres tandas (~50 s, valida antes de escribir)
- [x] 2.6 UI de combate con giro animado (620 ms) y registro de turnos
- [x] 2.7 UI de lectura humano/agente con revelación de la pista
- [x] 2.8 UI de tienda y resumen de run (salas, oro, almas, agentes, errores)
- [x] 2.9 Persistencia en `localStorage` y compartir con el origen real
- [x] Deploy preparado: `app/vercel.json` + sección en `README.md`
- [x] Verificación de usabilidad de Qwen4 (contenido y código)

## Siguiente
- [ ] 2.10 Pulido móvil, a11y y deploy (bloqueado: falta repo en GitHub)
- [ ] 2.11 E2E del flujo completo (requiere Playwright: ADR antes)
- [ ] Reproducir la run con RNG semillado (hoy el giro usa `Math.random`)

## Mediciones
| Fecha | Ctx | Prefill tok/s | Decode tok/s | Notas |
|---|---|---|---|---|
| 2026-12-05 | 32768 | 29,4* | 29,1 | 16 tokens, MTP. Prefill dominado por overhead |
| 2026-12-05 | 32768 | 108,7 | 25,7–47,1 | Contenido y código con JSON-schema, sin thinking |

| Build | JS | CSS | Tests |
|---|---|---|---|
| prod | 241 KB (75,7 KB gzip) | 19,9 KB (4,6 KB gzip) | 58 verdes |

## Dudas abiertas
- **Legibilidad de la pista.** Si el `tell` no permite razonar, el juego es azar.
  Hay que validar que las pistas distinguen de verdad humanos de agentes.
  Primer indicio: los 4 agentes del bestiario delatan paralelismo y cifras
  exactas; los 4 humanos se corrigen a mitad de frase. La pista se muestra
  tras decidir, así que el jugador aprende el patrón con las runs.
- Equilibrio: HP 12, daga 3/escudo 2/moneda 1/poción 2, reliquia x2.
  Sin playtesting aún: el combate dura ~2 turnos contra 8-24 de vida.
- Nombre del roguelite. Provisional: «El último humano: la sima».
- Hosting final (Vercel para empezar; Cloudflare Pages si hay picos).

## Decisiones
- ADR-0001: estado externalizado y tareas de un commit
- ADR-0002: sitio estático, contenido horneado, hosting gratuito
- ADR-0003: roguelite de tragaperras; rodillos + turnos + tienda, sin reflejos;
  fantasía oscura con capa «detecta al agente»; Qwen4 offline
