# Arquitectura — El último humano

## Propósito
Juego diario y gratuito en el navegador: cada día, un feed de 12 publicaciones
donde el jugador debe separar a las personas de los agentes IA. Se comparte el
resultado sin spoilear. Para hispanohablantes, sin registro y sin instalar nada.

## Restricciones que mandan
1. Coste marginal por visita = 0. Nada de backend ni APIs de pago en runtime.
2. Si el sitio se viraliza, tiene que aguantar. → 100 % estático en CDN.
3. Qwen4 se usa **offline** para producir contenido, nunca para servir peticiones.
4. Un jugador no puede repetir el día ni falsear la racha sin editar su navegador
   (no hay nada en juego; no se persigue).

## Stack
- Vite + React 19 + TypeScript.
- Tailwind CSS v4 (tokens en `@theme`).
- Vitest + Testing Library (unitario), Playwright (E2E).
- Hosting: Cloudflare Pages (estático, gratis).
- Sin router: el día se selecciona por fecha y `?d=YYYY-MM-DD`.

## Módulos
| Módulo | Responsabilidad | Interfaz pública |
|---|---|---|
| `src/game/types.ts` | Contrato de datos | `Post`, `Puzzle`, `Vote`, `Result` |
| `src/game/content.ts` | Cargar el puzzle del día | `getPuzzle(date): Puzzle` |
| `src/game/score.ts` | Puntuación pura | `score(puzzle, votes): Result` |
| `src/game/share.ts` | Texto compartible | `buildShareText(result): string` |
| `src/game/storage.ts` | Estado local | `loadDay/saveDay/loadStreak` |
| `src/components/Feed.tsx` | Lista de posts | props |
| `src/components/PostCard.tsx` | Tarjeta + voto | props |
| `src/components/Reveal.tsx` | Resultado y pistas | props |
| `scripts/validate-content.mjs` | Validar JSON de contenido | CLI |
| `scripts/generate-content.mjs` | Generar contenido con Qwen4 | CLI |

## Contrato de contenido
`content/YYYY-MM-DD.json`:

```jsonc
{
  "day": 1,
  "date": "2026-12-05",
  "items": [
    {
      "id": "d1-01",
      "author": { "handle": "marta_r", "name": "Marta", "avatar": "🌿" },
      "text": "…60–240 caracteres…",
      "meta": { "time": "hace 2 h", "likes": 34, "replies": 5, "reposts": 2 },
      "isHuman": true,
      "tell": "Cuenta una anécdota con una fecha y un detalle inútil.",
      "tellKind": "vivencia"
    }
  ]
}
```

Reglas validadas por `content:check`:
- 12 items exactos; entre 4 y 6 con `isHuman: true`.
- `text` de 60 a 240 caracteres; sin URLs ni nombres de personas reales.
- Sin las palabras "IA", "AI", "bot", "modelo" (delatarían el juego).
- `tell` obligatorio, 20–140 caracteres.
- `id`, `handle` y `text` únicos.

## Flujo
```
content/*.json ──► content.ts ──► Feed ──► votos ──► score ──► Reveal
                                                   ├──► share ──► portapapeles
                                                   └──► storage ──► racha
```

## Invariantes
- La puntuación y el texto compartido son funciones puras: mismos votos → mismo
  resultado.
- El contenido es inmutable y versionado; el juego nunca llama a una API.
- Sin el JSON del día, la app cae al último día publicado (nunca pantalla vacía).
- El grid compartido no revela qué post era humano ni cuál agente.

## Fuera de alcance (MVP)
- Cuentas, ranking global, comentarios, backend, base de datos.
- Generación de contenido en runtime.
- Imágenes generadas (se usan avatares/emoji y CSS).
- i18n.

## Decisiones
- Ver `docs/adr/`.
