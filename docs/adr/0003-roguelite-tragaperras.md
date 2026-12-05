# ADR-0003 — Pivote a roguelite de tragaperras

- Estado: aceptado
- Fecha: 2026-12-05

## Contexto

El MVP del puzzle diario ("marca qué posts son humanos") quedó técnicamente
cerrado, pero el producto no es el objetivo final: se quiere un juego de runs
tipo *Slots & Daggers*. El resto de restricciones se mantienen: gratis, 100 %
estático, muy visual, sin backend, y contenido generado offline con Qwen4.

## Decisión

- **Mecánicas:** tragaperras de 3 rodillos que resuelve el combate por turnos;
  tienda entre salas; run roguelite con victoria/derrota. **Sin minijuegos de
  reflejos**: son frágiles en móvil, difíciles de testear y rompen el modelo
  estático.
- **Tema:** fantasía oscura con capa «detecta al agente». Cada encuentro es una
  voz con un texto; el jugador decide si es **humano** o **agente**. Acertar al
  agente da ventaja en combate; acertar al humano lo convierte en aliado y da
  oro; fallar castiga.
- **Contenido:** Qwen4 lo genera offline y se hornea como JSON. La app no llama
  a ningún modelo en runtime.
- **Motor puro:** la lógica (rodillos, combate, lectura, run) vive en funciones
  sin React, con RNG semillado, para poder testearla con Vitest.
- **Continuidad:** el puzzle diario queda como legado hasta que el roguelite
  cubra su superficie; después se retira de la UI.

## Consecuencias

- Se conserva el hosting estático y el coste por visita de 0.
- El determinismo del RNG permite tests reproducibles y depuración de runs.
- El equilibrio de números (daño, escudos, HP, oro) se ajusta con tests y
  playtesting, no «a ojo».
- Nuevo riesgo: la capa de detección debe ser *legible* (la pista tiene que
  permitir razonar), o el juego se vuelve azar puro.
