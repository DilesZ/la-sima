import type { Puzzle } from "./types";

const modules = import.meta.glob<Puzzle>("../../content/*.json", {
  eager: true,
  import: "default",
});

const puzzles = Object.values(modules).sort((a, b) => a.date.localeCompare(b.date));

export function allPuzzles(): Puzzle[] {
  return puzzles;
}

export function localDate(now = new Date(), timeZone = "Europe/Madrid"): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function getPuzzle(date: string): Puzzle | null {
  const exact = puzzles.find((puzzle) => puzzle.date === date);
  if (exact) return exact;
  const before = puzzles.filter((puzzle) => puzzle.date <= date).at(-1);
  return before ?? puzzles.at(-1) ?? null;
}

export function getPuzzleByDay(day: number): Puzzle | null {
  return puzzles.find((puzzle) => puzzle.day === day) ?? null;
}

export function requestedDate(search: string, now = new Date()): string {
  const param = new URLSearchParams(search).get("d");
  return param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? param : localDate(now);
}
