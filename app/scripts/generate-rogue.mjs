#!/usr/bin/env node
/**
 * Genera el bestiario del roguelite con Qwen4 local (llama.cpp) y lo valida.
 *
 *   npm run content:gen:rogue            → reescribe content/rogue/bestiary.json
 *   npm run content:gen:rogue -- --dry   → genera y valida sin escribir
 *
 * Requiere el servidor en http://127.0.0.1:8080/v1 (scripts/start-qwen4.cmd).
 * Genera en tres tandas cortas: 4 agentes, 4 humanos y 6 objetos de tienda.
 */
import { spawnSync } from "node:child_process";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "content", "rogue", "bestiary.json");
const tmp = `${target}.tmp`;
const dry = process.argv.includes("--dry");
const url = process.env.QWEN_URL ?? "http://127.0.0.1:8080/v1/chat/completions";
const model = process.env.QWEN_MODEL ?? "qwen4-35b-a3b";

const enemySchema = {
  type: "object",
  additionalProperties: false,
  required: ["id", "name", "avatar", "text", "tell", "isAgent", "hp", "atk", "reward"],
  properties: {
    id: { type: "string", minLength: 3, maxLength: 20 },
    name: { type: "string", minLength: 3, maxLength: 22 },
    avatar: { type: "string", minLength: 1, maxLength: 8 },
    text: { type: "string", minLength: 60, maxLength: 190 },
    tell: { type: "string", minLength: 20, maxLength: 130 },
    isAgent: { type: "boolean" },
    hp: { type: "integer", minimum: 8, maximum: 24 },
    atk: { type: "integer", minimum: 2, maximum: 6 },
    reward: { type: "integer", minimum: 4, maximum: 12 },
  },
};

const enemiesSchema = {
  type: "object",
  additionalProperties: false,
  required: ["enemies"],
  properties: {
    enemies: { type: "array", minItems: 4, maxItems: 4, items: enemySchema },
  },
};

const shopSchema = {
  type: "object",
  additionalProperties: false,
  required: ["shop"],
  properties: {
    shop: {
      type: "array",
      minItems: 6,
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "name", "desc", "kind", "cost", "power", "reel"],
        properties: {
          id: { type: "string", minLength: 3, maxLength: 20 },
          name: { type: "string", minLength: 3, maxLength: 26 },
          desc: { type: "string", minLength: 20, maxLength: 118 },
          kind: { type: "string", enum: ["reel", "heal", "max-hp"] },
          cost: { type: "integer", minimum: 2, maximum: 12 },
          power: { type: "integer", minimum: 1, maximum: 5 },
          reel: {
            type: "string",
            enum: ["daga", "escudo", "moneda", "pocion", "reliquia"],
          },
        },
      },
    },
  },
};

async function ask({ system, user, schema, name, maxTokens, temperature }) {
  const started = Date.now();
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name, schema, strict: true },
      },
      max_tokens: maxTokens,
      temperature,
      stream: false,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });

  if (!res.ok) throw new Error(`HTTP ${res.status} en ${name}`);
  const data = await res.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(content);
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`  ${name}: ok en ${secs}s`);
  return parsed;
}

const system =
  "Eres escritor de un roguelite de fantasía oscura. Español de España, seco. Respondes solo con JSON.";

console.log(`Generando bestiario con ${model}…`);

const agents = await ask({
  system,
  name: "agents",
  schema: enemiesSchema,
  maxTokens: 1800,
  temperature: 0.9,
  user:
    "Crea 4 encuentros que son AGENTES disfrazados (isAgent=true) en una red en ruinas. " +
    "text (60-190 caracteres) es su voz: una publicación que suplica, presume o adoctrina, y TERMINA EN FRASE COMPLETA. " +
    "tell (20-130) es la pista que lo delata: paralelismo perfecto, cifras exactas sin fuente, cero imperfección, imperativos. " +
    "name inquietante; avatar un emoji; hp 8-24, atk 2-6, reward 4-12; ids únicos en minúsculas.",
});

const humans = await ask({
  system,
  name: "humans",
  schema: enemiesSchema,
  maxTokens: 1800,
  temperature: 0.95,
  user:
    "Crea 4 encuentros que son PERSONAS reales (isAgent=false) escondidas en esa red. " +
    "text (60-190) es su voz: minúsculas, un detalle concreto e inútil, una duda, una corrección a mitad de frase, un número raro. TERMINA EN FRASE COMPLETA y no suena a folleto. " +
    "tell (20-130) es la pista de que es humano: se equivoca, se contradice, cuenta algo trivial, no concluye. " +
    "name cotidiano; avatar un emoji; hp 8-24, atk 2-6, reward 4-12; ids únicos en minúsculas. Nada de motivación.",
});

const shop = await ask({
  system,
  name: "shop",
  schema: shopSchema,
  maxTokens: 1400,
  temperature: 0.85,
  user:
    "Crea 6 objetos de tienda. Al menos 3 kind='reel' (reel = daga, escudo o reliquia), al menos 1 kind='heal' y al menos 1 kind='max-hp'. " +
    "En kind='reel', power=1. En heal y max-hp, power es la vida curada o la vida máxima extra, y reel='pocion'. " +
    "desc 20-118 caracteres, una frase seca. cost 2-12, ids únicos en minúsculas. Lo más potente cuesta más.",
});

const data = {
  version: 1,
  enemies: [...agents.enemies, ...humans.enemies],
  shop: shop.shop,
};

await writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, "utf8");

const check = spawnSync(process.execPath, [join(root, "scripts", "validate-rogue.mjs"), tmp], {
  encoding: "utf8",
});

if (check.status !== 0) {
  await rm(tmp, { force: true });
  console.error(check.stdout.trim());
  console.error(check.stderr.trim());
  console.error("El contenido generado no valida. bestiary.json queda intacto.");
  process.exit(1);
}

if (dry) {
  await rm(tmp, { force: true });
  console.log("--dry: validado, no se ha escrito nada.");
} else {
  const previous = await readFile(target, "utf8").catch(() => "");
  await writeFile(`${target}.bak`, previous, "utf8").catch(() => {});
  await rename(tmp, target);
  console.log("bestiary.json actualizado.");
}
