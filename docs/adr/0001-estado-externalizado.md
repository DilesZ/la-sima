# ADR-0001 — Estado externalizado y tareas de un commit

- Fecha: 2026-12-05
- Estado: aceptado

## Contexto
El proyecto se implementa con un modelo local de 35B sobre una RTX 3060 de 12 GB.
La ventana útil es de 64K tokens y el prefill cuesta ~5 min por 32K. Meter el
proyecto en el contexto no es viable ni deseable: la atención se degrada y el
tiempo por iteración se dispara.

## Decisión
1. La memoria del proyecto vive en archivos versionados: `AGENTS.md`, `PLAN.md`,
   `PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/adr/` y el historial de git.
2. Cada sesión empieza fresca, lee `PROGRESS.md` y ejecuta **una** tarea.
3. Cada tarea es un commit: ≤5 archivos, ≤400 líneas, 1 comando de verificación.
4. El código se localiza con `rg` y se lee por ventanas (±40 líneas), no entero.
5. Los tests son el criterio de verdad, no la opinión del modelo.
6. La arquitectura se decide fuera del bucle (humano o modelo grande) y se
   escribe como ADR antes de implementar.

## Alternativas consideradas
- **Contexto gigante (128K–1M):** más memoria y prefill inviable en esta GPU;
  no elimina el problema de atención diluida.
- **Un agente único que recuerde todo:** el contexto crece y la calidad cae;
  no hay recuperación tras un fallo.
- **Paralelizar agentes:** un solo GPU, se pelean por VRAM y ancho de banda.

## Consecuencias
- Más fricción inicial (escribir briefs) a cambio de sesiones cortas y baratas.
- El proyecto escala a cualquier tamaño: el límite pasa a ser el número de
  tareas, no la ventana.
- Si el brief no cabe en ~500 tokens, la tarea está mal dividida.
