#!/usr/bin/env node
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = join(root, "content");

const TELL_KINDS = new Set([
  "vivencia",
  "lexico",
  "estructura",
  "demasiado-perfecto",
  "demasiado-util",
  "error-humano",
  "contexto",
]);

const BANNED = [
  [/\bIA\b/i, "«IA»"],
  [/\bAI\b/i, "«AI»"],
  [/\bbots?\b/i, "«bot»"],
  [/\bmodelos?\b/i, "«modelo»"],
  [/\bChatGPT\b/i, "«ChatGPT»"],
  [/\bLLMs?\b/i, "«LLM»"],
];

const URL_RE = /(https?:\/\/|www\.)/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validatePuzzle(puzzle, file) {
  const errors = [];
  const add = (msg) => errors.push(`${file}: ${msg}`);

  if (!puzzle || typeof puzzle !== "object") {
    add("el JSON no es un objeto");
    return errors;
  }
  if (!Number.isInteger(puzzle.day) || puzzle.day < 1) add("«day» debe ser un entero ≥ 1");
  if (typeof puzzle.date !== "string" || !DATE_RE.test(puzzle.date)) {
    add("«date» debe tener formato YYYY-MM-DD");
  }
  if (!Array.isArray(puzzle.items)) {
    add("«items» debe ser un array");
    return errors;
  }
  if (puzzle.items.length !== 12) add(`deben ser 12 items, hay ${puzzle.items.length}`);

  const humans = puzzle.items.filter((item) => item?.isHuman === true).length;
  if (humans < 4 || humans > 6) add(`debe haber entre 4 y 6 humanos, hay ${humans}`);

  const ids = new Set();
  const handles = new Set();
  const texts = new Set();

  puzzle.items.forEach((item, index) => {
    const at = `items[${index}]`;
    if (!item || typeof item !== "object") {
      add(`${at} no es un objeto`);
      return;
    }
    if (typeof item.id !== "string" || item.id.length < 3) add(`${at}.id inválido`);
    if (ids.has(item.id)) add(`${at}.id duplicado: ${item.id}`);
    ids.add(item.id);

    const author = item.author ?? {};
    if (typeof author.handle !== "string" || author.handle.length < 3) add(`${at}.author.handle inválido`);
    if (typeof author.name !== "string" || author.name.length < 1) add(`${at}.author.name inválido`);
    if (typeof author.avatar !== "string" || author.avatar.length < 1) add(`${at}.author.avatar inválido`);
    if (handles.has(author.handle)) add(`${at}.author.handle duplicado: ${author.handle}`);
    handles.add(author.handle);

    if (typeof item.text !== "string") {
      add(`${at}.text debe ser string`);
      return;
    }
    if (item.text.length < 60 || item.text.length > 240) {
      add(`${at}.text debe medir entre 60 y 240 caracteres (mide ${item.text.length})`);
    }
    if (URL_RE.test(item.text)) add(`${at}.text contiene una URL`);
    for (const [re, label] of BANNED) {
      if (re.test(item.text)) add(`${at}.text contiene ${label}, que delata el juego`);
    }
    if (texts.has(item.text)) add(`${at}.text duplicado`);
    texts.add(item.text);

    if (typeof item.isHuman !== "boolean") add(`${at}.isHuman debe ser boolean`);
    if (typeof item.tell !== "string" || item.tell.length < 20 || item.tell.length > 140) {
      add(`${at}.tell debe medir entre 20 y 140 caracteres`);
    }
    if (!TELL_KINDS.has(item.tellKind)) add(`${at}.tellKind inválido: ${item.tellKind}`);

    const meta = item.meta ?? {};
    if (typeof meta.time !== "string") add(`${at}.meta.time debe ser string`);
    for (const key of ["likes", "replies", "reposts"]) {
      if (!Number.isInteger(meta[key]) || meta[key] < 0) add(`${at}.meta.${key} debe ser entero ≥ 0`);
    }
  });

  return errors;
}

async function main() {
  const only = process.argv[2];
  let files;
  try {
    files = (await readdir(contentDir)).filter((f) => f.endsWith(".json")).sort();
  } catch {
    console.error(`No existe el directorio ${contentDir}`);
    process.exit(1);
  }

  if (only) files = files.filter((f) => f === only);
  if (files.length === 0) {
    console.error("No hay ficheros de contenido que validar.");
    process.exit(1);
  }

  let total = 0;
  const allErrors = [];

  for (const file of files) {
    const raw = await readFile(join(contentDir, file), "utf8");
    let puzzle;
    try {
      puzzle = JSON.parse(raw);
    } catch (error) {
      allErrors.push(`${file}: JSON inválido (${error.message})`);
      continue;
    }
    const expectedName = `${puzzle.date}.json`;
    if (expectedName !== file) {
      allErrors.push(`${file}: el nombre no coincide con la fecha (${expectedName})`);
    }
    const errors = validatePuzzle(puzzle, file);
    allErrors.push(...errors);
    total += Array.isArray(puzzle.items) ? puzzle.items.length : 0;
    if (errors.length === 0) {
      const humans = puzzle.items.filter((i) => i.isHuman).length;
      console.log(`OK  ${file}  ·  ${puzzle.items.length} posts  ·  ${humans} humanos`);
    }
  }

  if (allErrors.length > 0) {
    console.error(`\n${allErrors.length} error(es):`);
    for (const error of allErrors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.log(`\n${files.length} fichero(s) · ${total} posts · todo válido.`);
}

main();
