# PROGRESS

_Actualizar al cerrar cada sesión. Es la memoria entre sesiones._

## Estado
- Fecha: 2026-12-05
- Hito activo: **2 — La sima (roguelite de tragaperras)**
- Servidor: arriba en `http://127.0.0.1:8080/v1`, alias `qwen4-35b-a3b`, 32K
- Modelo: `models/Qwen4-35B-A3B-GGUF` (UD-IQ3_XXS + mmproj-BF16)
- App: `app/` — en transición del puzzle diario al roguelite
- Deploy: config Vercel lista (`app/vercel.json`); repo git sin remoto todavía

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
- [x] Deploy preparado: `app/vercel.json` + sección en `README.md`
- [x] Verificación de usabilidad de Qwen4 (contenido y código)

## Siguiente
- [ ] 2.2 Motor puro: `resolveSpin`, `resolveTurn`, `resolveRead` + tests
- [ ] 2.3 Run: salas, HP/oro, victoria/derrota + tests
- [ ] 2.4 Tienda y loadout + tests
- [ ] 2.5 Contrato de contenido + validador + generador Qwen4
- [ ] 2.6–2.9 UI del roguelite, persistencia y share
- [ ] 2.10–2.11 Pulido, deploy y E2E

## Mediciones
| Fecha | Ctx | Prefill tok/s | Decode tok/s | Notas |
|---|---|---|---|---|
| 2026-12-05 | 32768 | 29,4* | 29,1 | 16 tokens, MTP. Prefill dominado por overhead |
| 2026-12-05 | 32768 | 108,7 | 25,7–47,1 | Contenido y código con JSON-schema, sin thinking |

| Build | JS | CSS | Tests |
|---|---|---|---|
| prod | 235 KB (74,8 KB gzip) | 15,9 KB (4,1 KB gzip) | 22 verdes |

## Dudas abiertas
- **Legibilidad de la pista.** Si el `tell` no permite razonar, el juego es azar.
  Hay que validar que las pistas distinguen de verdad humanos de agentes.
- Equilibrio inicial: HP 12, dado 3/escudo 2/moneda 1/poción 2, reliquia x2.
  Se ajustará con tests y playtesting.
- Nombre del roguelite. Provisional: «El último humano: la sima».
- Dominio y hosting final (Vercel para empezar; Cloudflare Pages si hay picos).

## Decisiones
- ADR-0001: estado externalizado y tareas de un commit
- ADR-0002: sitio estático, contenido horneado, hosting gratuito
- ADR-0003: roguelite de tragaperras; rodillos + turnos + tienda, sin reflejos;
  fantasía oscura con capa «detecta al agente»; Qwen4 offline
