#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = process.argv[2]
  ? resolve(process.argv[2])
  : join(root, "content", "rogue", "bestiary.json");

const REELS = new Set(["daga", "escudo", "moneda", "pocion", "reliquia"]);
const KINDS = new Set(["reel", "heal", "max-hp"]);

export function validateRogue(data) {
  const errors = [];
  const add = (msg) => errors.push(msg);

  if (!data || typeof data !== "object") {
    add("el JSON no es un objeto");
    return errors;
  }
  if (data.version !== 1) add("«version» debe ser 1");

  if (!Array.isArray(data.enemies)) {
    add("«enemies» debe ser un array");
    return errors;
  }
  if (data.enemies.length < 8) {
    add(`se esperan al menos 8 encuentros, hay ${data.enemies.length}`);
  }

  const agents = data.enemies.filter((e) => e?.isAgent === true).length;
  const humans = data.enemies.filter((e) => e?.isAgent === false).length;
  if (agents < 4) add(`se esperan al menos 4 agentes, hay ${agents}`);
  if (humans < 4) add(`se esperan al menos 4 humanos, hay ${humans}`);

  const ids = new Set();
  const names = new Set();

  data.enemies.forEach((e, i) => {
    const at = `enemies[${i}]`;
    if (!e || typeof e !== "object") {
      add(`${at} no es un objeto`);
      return;
    }
    if (typeof e.id !== "string" || e.id.length < 3) add(`${at}.id inválido`);
    if (ids.has(e.id)) add(`${at}.id duplicado: ${e.id}`);
    ids.add(e.id);

    if (typeof e.name !== "string" || e.name.length < 2) add(`${at}.name inválido`);
    if (names.has(e.name)) add(`${at}.name duplicado: ${e.name}`);
    names.add(e.name);

    if (typeof e.avatar !== "string" || e.avatar.length < 1) add(`${at}.avatar inválido`);
    if (typeof e.text !== "string" || e.text.length < 60 || e.text.length > 240) {
      add(`${at}.text debe medir 60-240 caracteres (mide ${e.text?.length})`);
    }
    if (typeof e.tell !== "string" || e.tell.length < 20 || e.tell.length > 140) {
      add(`${at}.tell debe medir 20-140 caracteres (mide ${e.tell?.length})`);
    }
    if (typeof e.isAgent !== "boolean") add(`${at}.isAgent debe ser boolean`);
    if (!Number.isInteger(e.hp) || e.hp < 1 || e.hp > 40) add(`${at}.hp inválido`);
    if (!Number.isInteger(e.atk) || e.atk < 0 || e.atk > 12) add(`${at}.atk inválido`);
    if (!Number.isInteger(e.reward) || e.reward < 0 || e.reward > 30) {
      add(`${at}.reward inválido`);
    }
  });

  if (!Array.isArray(data.shop)) {
    add("«shop» debe ser un array");
    return errors;
  }
  if (data.shop.length < 5) add(`se esperan al menos 5 objetos, hay ${data.shop.length}`);

  const kinds = { reel: 0, heal: 0, "max-hp": 0 };
  const shopIds = new Set();

  data.shop.forEach((it, i) => {
    const at = `shop[${i}]`;
    if (!it || typeof it !== "object") {
      add(`${at} no es un objeto`);
      return;
    }
    if (typeof it.id !== "string" || it.id.length < 3) add(`${at}.id inválido`);
    if (shopIds.has(it.id)) add(`${at}.id duplicado: ${it.id}`);
    shopIds.add(it.id);

    if (typeof it.name !== "string" || it.name.length < 3) add(`${at}.name inválido`);
    if (typeof it.desc !== "string" || it.desc.length < 20 || it.desc.length > 140) {
      add(`${at}.desc debe medir 20-140 caracteres (mide ${it.desc?.length})`);
    }
    if (!KINDS.has(it.kind)) {
      add(`${at}.kind inválido: ${it.kind}`);
      return;
    }
    kinds[it.kind] += 1;

    if (!Number.isInteger(it.cost) || it.cost < 1 || it.cost > 20) add(`${at}.cost inválido`);
    if (!Number.isInteger(it.power) || it.power < 1 || it.power > 6) add(`${at}.power inválido`);
    if (it.kind === "reel" && !REELS.has(it.reel)) {
      add(`${at}.reel inválido para kind=reel`);
    }
  });

  if (kinds.reel < 1) add("se espera al menos 1 objeto de tipo reel");
  if (kinds.heal < 1) add("se espera al menos 1 objeto de tipo heal");
  if (kinds["max-hp"] < 1) add("se espera al menos 1 objeto de tipo max-hp");

  return errors;
}

let data;
try {
  data = JSON.parse(await readFile(file, "utf8"));
} catch (error) {
  console.error(`No se pudo leer ${file}: ${error.message}`);
  process.exit(1);
}

const errors = validateRogue(data);
if (errors.length > 0) {
  console.error(`${errors.length} error(es) en bestiary.json:`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const agents = data.enemies.filter((e) => e.isAgent).length;
console.log(
  `OK  bestiary.json  ·  ${data.enemies.length} encuentros (${agents} agentes / ${data.enemies.length - agents} humanos)  ·  ${data.shop.length} objetos`,
);
