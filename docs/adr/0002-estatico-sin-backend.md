# ADR-0002 — Sitio estático, contenido horneado y hosting gratuito

- Fecha: 2026-12-05
- Estado: aceptado

## Contexto
El objetivo es una web interactiva con potencial viral. Viral significa picos de
tráfico impredecibles y, si el producto gusta, coste recurrente. El presupuesto
es cero y el único hardware es una RTX 3060 con un modelo de 35B.

## Decisión
1. El sitio es una SPA estática (Vite + React + TS), sin backend.
2. Todo el contenido del juego se genera **offline** con Qwen4 y se versiona como
   JSON en `content/`.
3. El estado del jugador vive en `localStorage`.
4. El deploy es Cloudflare Pages (plan gratuito, ancho de banda ilimitado).
5. El modelo local nunca sirve peticiones HTTP en producción.

## Alternativas consideradas
- **Next.js con SSR/ISR:** necesita un runtime; más superficie y coste. No aporta
  nada a un juego de una sola pantalla.
- **Backend propio + LLM en runtime:** cada visita costaría dinero y latencia, y
  el pico viral tumbaría el servidor. Descartado.
- **App móvil:** fricción de instalación; mata el loop de compartir.
- **Vercel/Netlify free:** válidos, pero Cloudflare Pages no cobra por ancho de
  banda y aguanta mejor los picos.

## Consecuencias
- Coste de infraestructura: 0 $/mes.
- El contenido es el cuello de botella, no la infraestructura: hay que producir y
  curar 12 posts/día.
- Sin ranking global ni percentil real. Se usan rangos honestos, no estadísticas
  inventadas.
- Si más adelante hace falta ranking, se añade un backend pequeño sin reescribir
  el juego: `score` ya es una función pura.
