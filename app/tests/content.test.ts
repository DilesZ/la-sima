import { describe, expect, it } from "vitest";
import puzzle from "../content/2026-12-05.json";

describe("contenido de ejemplo", () => {
  it("tiene 12 publicaciones y entre 4 y 6 humanos", () => {
    expect(puzzle.items).toHaveLength(12);
    const humans = puzzle.items.filter((item) => item.isHuman).length;
    expect(humans).toBeGreaterThanOrEqual(4);
    expect(humans).toBeLessThanOrEqual(6);
  });

  it("cada post tiene pista, autor y métricas", () => {
    for (const item of puzzle.items) {
      expect(item.tell.length).toBeGreaterThanOrEqual(20);
      expect(item.author.handle.length).toBeGreaterThan(2);
      expect(item.meta.likes).toBeGreaterThanOrEqual(0);
    }
  });

  it("no repite ids ni textos y no filtra el juego", () => {
    const ids = new Set(puzzle.items.map((item) => item.id));
    const texts = new Set(puzzle.items.map((item) => item.text));
    expect(ids.size).toBe(12);
    expect(texts.size).toBe(12);
    for (const item of puzzle.items) {
      expect(item.text.length).toBeGreaterThanOrEqual(60);
      expect(item.text.length).toBeLessThanOrEqual(240);
      expect(/\b(IA|AI|bots?|modelos?|ChatGPT|LLMs?)\b/i.test(item.text)).toBe(false);
      expect(/(https?:\/\/|www\.)/i.test(item.text)).toBe(false);
    }
  });
});
