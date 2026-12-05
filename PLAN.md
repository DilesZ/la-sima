# PLAN

Un hito = 5–15 tareas. Una tarea = una rebanada vertical verificable.
Nada entra si no tiene criterio de aceptación ejecutable.

## Hito 0 — Validar el entorno

| ID | Tarea | Aceptación | Estado |
|---|---|---|---|
| 0.1 | Arrancar llama-server con Qwen4 | `GET /v1/models` responde y un chat devuelve texto | [x] |
| 0.2 | Medir decode y prefill (1K y 16K) | tok/s anotados en `PROGRESS.md` | [ ] |
| 0.3 | Definir el proyecto real | `docs/ARCHITECTURE.md` con módulos e interfaces | [x] |
| 0.4 | Definir comandos build/test/lint | `AGENTS.md` sin `TODO` | [x] |

## Hito 1 — El último humano (MVP)

Producto: juego diario estático. Cada día, un feed de 12 publicaciones; el
jugador marca cuáles son humanos y cuáles agentes IA. Al enviar, se revela cada
post con la pista que lo delataba. El resultado se comparte como grid sin
spoilear. Coste por visita: 0.

| ID | Tarea | Aceptación | Estado |
|---|---|---|---|
| 1.1 | Toolchain: Vite + React + TS + Tailwind + Vitest | `npm test` verde y `npm run build` genera `dist/` | [x] |
| 1.2 | Contrato de contenido + validador | `npm run content:check` falla con un JSON inválido y pasa con el de ejemplo | [x] |
| 1.3 | Tokens de diseño + shell visual | La home renderiza con paleta, tipografía y header definitivos | [x] |
| 1.4 | Lógica de juego y puntuación (pura) | Tests de `score` y `share` verdes | [x] |
| 1.5 | `PostCard` + `Feed` con 12 posts de ejemplo | Renderiza 12 tarjetas desde JSON | [x] |
| 1.6 | Voto + estado con `useReducer` | Marcar/desmarcar 12 posts actualiza el contador | [x] |
| 1.7 | Revelación + pistas + rangos | Al enviar, cada post muestra acierto/fallo y su `tell` | [x] |
| 1.8 | Grid compartible + Web Share API | Copiar y compartir producen el texto exacto (test) | [x] |
| 1.9 | Persistencia diaria y racha | Recargar no permite repetir; la racha persiste | [x] |
| 1.10 | Pipeline de generación con Qwen4 (7 días) | `npm run content:gen` escribe 7 JSON válidos | [ ] |
| 1.11 | SEO, meta/OG y deploy | URL pública en Cloudflare Pages con preview OG | [ ] |
| 1.12 | Pulido móvil y accesibilidad | Lighthouse ≥95 en móvil; navegable con teclado | [ ] |
| 1.13 | E2E del flujo completo | Playwright: jugar → revelar → compartir | [ ] |

## Hito 2 — La sima (roguelite de tragaperras)

Producto: run roguelite de fantasía oscura. Cada encuentro es una «voz» que
puede ser humana o un agente disfrazado. El jugador la lee, decide, y los
rodillos resuelven el combate por turnos. Tienda entre salas. Muerte = fin de
run. Contenido generado offline con Qwen4; sitio estático y gratis.

> Hito 1 queda como legado técnico. 1.10–1.13 ya no aplican al producto actual
> salvo las piezas reutilizables (build, a11y, deploy).

| ID | Tarea | Aceptación | Estado |
|---|---|---|---|
| 2.1 | Diseño + ADR | ADR-0003 y Hito 2 en `PLAN.md` | [x] |
| 2.2 | Motor puro: rodillos + combate + lectura | Tests de `resolveSpin`, `resolveTurn`, `resolveRead` verdes | [ ] |
| 2.3 | Run: salas, HP/oro, victoria/derrota | Tests de avance de run y fin de partida verdes | [ ] |
| 2.4 | Tienda y loadout | Comprar mejora actualiza stats; sin oro no compra | [ ] |
| 2.5 | Contrato de contenido + validador + generador Qwen4 | `content:check` valida bestiario; `content:gen` escribe JSON | [ ] |
| 2.6 | UI: rodillos + combate | Se gira, se aplica daño y el enemigo contraataca | [ ] |
| 2.7 | UI: lectura humano/agente + revelación | Decisión correcta/incorrecta altera la run y muestra la pista | [ ] |
| 2.8 | UI: tienda + mapa + resumen de run | Run completa de principio a fin en pantalla | [ ] |
| 2.9 | Persistencia de run + compartir | Recargar retoma la run; resumen compartible | [ ] |
| 2.10 | Pulido móvil, a11y y deploy | Lighthouse ≥95 móvil; teclado; URL pública | [ ] |
| 2.11 | E2E del flujo completo | Playwright: empezar → leer → combatir → morir/ganar | [ ] |

## Backlog (sin priorizar)
- Modo 2: "Demuestra que eres humano" (interrogatorio inverso).
- Archivo de días anteriores.
- i18n (inglés).
- Ranking real (requiere backend; solo si hay tracción).
- "Infinite español" como segundo producto.
