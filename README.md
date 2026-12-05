# local-ai workspace

Espacio de trabajo para construir proyectos con **Qwen4-35B-A3B** en local
(RTX 3060 12 GB + 32 GB RAM), usando estado externalizado en vez de contexto
gigante.

## Arranque rápido

```powershell
# 1. Descargar el modelo (solo la primera vez, ~29 GB)
.\scripts\download-model.ps1

# 2. Arrancar el servidor OpenAI-compatible
.\scripts\start-qwen4.ps1

# 3. Comprobar
curl.exe http://127.0.0.1:8080/v1/models
```

El modelo queda expuesto en `http://127.0.0.1:8080/v1` con alias
`qwen4-35b-a3b`. `opencode.json` ya lo declara como provider `qwen4-local`.

## La app

El juego vive en `app/`. Es una SPA estática: sin backend, sin APIs, sin coste
por visita.

```powershell
cd app
npm install
npm run dev            # http://localhost:5173
npm test               # 58 tests
npm run build          # genera dist/ (~76 KB gzip de JS)
npm run content:check  # valida los JSON de contenido
npm run content:gen:rogue -- --dry  # regenera el bestiario con Qwen4 y valida
```

El juego es un roguelite de tragaperras: 8 salas, cada una con una voz que
puede ser humana o un agente disfrazado. Lees, decides, y si hay combate los
rodillos resuelven el turno. Tienda entre salas y run persistida en el
navegador. Todo el contenido está horneado en `app/content/rogue/bestiary.json`
(generado offline con Qwen4). El puzzle diario anterior queda en el historial
de git.

## Desplegar (GitHub + Vercel, gratis)

El build es estático: cualquier host sirve. Para empezar, GitHub (código) +
Vercel (hosting con auto-deploy y previews de cada PR).

```powershell
# 1. Crea el repo y sube el código (GitHub CLI)
gh auth login
gh repo create TU-REPO --public --source . --remote origin --push
```

O a mano: crea un repo vacío en github.com/new y luego
`git remote add origin ...` + `git push -u origin main`.

En Vercel → **Add New Project** → importa el repo y ajusta:

| Ajuste | Valor |
|---|---|
| Root Directory | `app` |
| Framework Preset | Vite (automático) |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Cada `git push` a `main` redespliega solo. `app/vercel.json` fija caché
inmutable para los assets con hash y cabeceras de seguridad básicas.

**Aviso de ancho de banda:** Vercel Hobby incluye 100 GB/mes; Cloudflare Pages
no cobra ancho de banda. Si el sitio se viraliza, migrar es mover un JSON.

## Estructura

| Ruta | Para qué |
|---|---|
| `AGENTS.md` | Contrato que lee el agente en cada sesión |
| `PLAN.md` | Hitos y tareas con criterio de aceptación |
| `PROGRESS.md` | Estado entre sesiones (hecho / siguiente / mediciones) |
| `docs/ARCHITECTURE.md` | Mapa de módulos e invariantes |
| `docs/adr/` | Decisiones de arquitectura |
| `tasks/_TEMPLATE.md` | Plantilla de brief de tarea |
| `scripts/` | Arranque del servidor y descarga del modelo |
| `models/`, `tools/`, `cache/` | Pesos y binarios (ignorados por git) |

## Modelo

- **Qwen4-35B-A3B**, Apache 2.0 (dic 2026).
- Quant **UD-IQ3_XXS**: 17.2 GB en memoria sin el engram, 94.8 % de la calidad BF16.
- El engram (11.5 GB) vive en el NVMe y se lee bajo demanda con
  `--load-mode mmap --lazy-mode on -ot per_layer_token_embd=CPU`.
- Reparto: ~21 de 40 capas de expertos en GPU, el resto en RAM.

## Ajustes útiles

```powershell
.\scripts\start-qwen4.ps1 -Reasoning off   # sin thinking: mucho más rápido
.\scripts\start-qwen4.ps1 -Ctx 32768       # menos KV cache
.\scripts\start-qwen4.ps1 -CpuMoe 24       # más expertos en RAM (si falta VRAM)
.\scripts\start-qwen4.ps1 -CpuMoe 14       # más expertos en GPU (si sobra VRAM)
```

## Método de trabajo

No se mete el proyecto en el contexto. Se trabaja en tareas de un commit:
brief corto → cambio mínimo → test → actualizar `PROGRESS.md`. Ver
`docs/adr/0001-estado-externalizado.md`.
