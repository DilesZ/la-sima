import type { Result } from "./types";

export const SITE_URL = "elultimohumano.pages.dev";

export function buildShareGrid(result: Result): string {
  return result.perItem.map((entry) => (entry.correct ? "🟩" : "🟥")).join("");
}

export function buildShareText(result: Result, siteUrl = SITE_URL): string {
  return [
    `El último humano #${result.puzzle.day}`,
    buildShareGrid(result),
    `${result.correct}/${result.total} · ${result.rank.label}`,
    siteUrl,
  ].join("\n");
}
