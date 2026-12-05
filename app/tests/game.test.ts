import { beforeEach, describe, expect, it } from "vitest";
import puzzleJson from "../content/2026-12-05.json";
import type { Puzzle, Votes } from "../src/game/types";
import { rankFor, score } from "../src/game/score";
import { buildShareGrid, buildShareText } from "../src/game/share";
import {
  getPuzzle,
  getPuzzleByDay,
  localDate,
  requestedDate,
} from "../src/game/content";
import { loadDay, loadStreak, saveDay, updateStreak } from "../src/game/storage";

const puzzle = puzzleJson as unknown as Puzzle;

function perfectVotes(input: Puzzle): Votes {
  return Object.fromEntries(input.items.map((item) => [item.id, item.isHuman]));
}

function invertedVotes(input: Puzzle): Votes {
  return Object.fromEntries(input.items.map((item) => [item.id, !item.isHuman]));
}

describe("score", () => {
  it("puntúa 12/12 con todas las respuestas correctas", () => {
    const result = score(puzzle, perfectVotes(puzzle));
    expect(result.correct).toBe(12);
    expect(result.total).toBe(12);
    expect(result.correctHuman).toBe(6);
    expect(result.correctAgent).toBe(6);
    expect(result.rank.id).toBe("ultimo-humano");
  });

  it("puntúa 0 con todas las respuestas invertidas", () => {
    const result = score(puzzle, invertedVotes(puzzle));
    expect(result.correct).toBe(0);
    expect(result.rank.id).toBe("turista");
  });

  it("cuenta como fallo lo que no se ha respondido", () => {
    const result = score(puzzle, {});
    expect(result.correct).toBe(0);
    expect(result.perItem.every((entry) => entry.correct === false)).toBe(true);
  });

  it("asigna rangos por tramos", () => {
    expect(rankFor(12, 12).id).toBe("ultimo-humano");
    expect(rankFor(10, 12).id).toBe("casi-humano");
    expect(rankFor(8, 12).id).toBe("detector");
    expect(rankFor(4, 12).id).toBe("observador");
    expect(rankFor(1, 12).id).toBe("turista");
    expect(rankFor(0, 0).id).toBe("turista");
  });
});

describe("share", () => {
  it("genera un grid de 12 casillas sin spoilear", () => {
    const result = score(puzzle, perfectVotes(puzzle));
    const cells = Array.from(buildShareGrid(result));
    expect(cells).toHaveLength(12);
    expect(cells.every((cell) => cell === "🟩")).toBe(true);
  });

  it("marca en rojo solo las falladas", () => {
    const votes = perfectVotes(puzzle);
    const first = puzzle.items[0];
    votes[first.id] = !first.isHuman;
    const cells = Array.from(buildShareGrid(score(puzzle, votes)));
    expect(cells[0]).toBe("🟥");
    expect(cells.slice(1).every((cell) => cell === "🟩")).toBe(true);
  });

  it("compone el texto compartible", () => {
    const result = score(puzzle, perfectVotes(puzzle));
    const text = buildShareText(result, "ejemplo.test");
    expect(text).toContain("El último humano #1");
    expect(text).toContain("12/12");
    expect(text).toContain("El último humano");
    expect(text.endsWith("ejemplo.test")).toBe(true);
  });
});

describe("content", () => {
  it("carga el puzzle del día exacto", () => {
    const found = getPuzzle("2026-12-05");
    expect(found?.day).toBe(1);
  });

  it("cae al último día publicado si no hay contenido para la fecha", () => {
    expect(getPuzzle("2026-12-06")?.date).toBe("2026-12-05");
    expect(getPuzzle("2020-01-01")?.date).toBe("2026-12-05");
  });

  it("busca por número de día", () => {
    expect(getPuzzleByDay(1)?.date).toBe("2026-12-05");
    expect(getPuzzleByDay(99)).toBeNull();
  });

  it("calcula la fecha local en Madrid", () => {
    expect(localDate(new Date("2026-12-05T23:30:00Z"))).toBe("2026-12-06");
    expect(localDate(new Date("2026-12-05T10:00:00Z"))).toBe("2026-12-05");
  });

  it("lee ?d= y descarta fechas inválidas", () => {
    expect(requestedDate("?d=2026-12-05")).toBe("2026-12-05");
    expect(requestedDate("?d=ayer", new Date("2026-12-05T10:00:00Z"))).toBe("2026-12-05");
  });
});

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("guarda y recupera los votos del día", () => {
    const votes = perfectVotes(puzzle);
    saveDay("2026-12-05", votes);
    expect(loadDay("2026-12-05")).toEqual(votes);
    expect(loadDay("2026-12-06")).toBeNull();
  });

  it("sube la racha solo con días consecutivos", () => {
    expect(updateStreak("2026-12-05")).toBe(1);
    expect(updateStreak("2026-12-05")).toBe(1);
    expect(updateStreak("2026-12-06")).toBe(2);
    expect(updateStreak("2026-12-06")).toBe(2);
    expect(updateStreak("2026-12-09")).toBe(1);
    expect(loadStreak()?.count).toBe(1);
  });
});
