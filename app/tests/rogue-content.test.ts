import { describe, expect, it } from "vitest";
import bestiary from "../content/rogue/bestiary.json";
import { REELS } from "../src/rogue/types";
import type { Enemy, ShopItem } from "../src/rogue/types";

const enemies = bestiary.enemies as unknown as Enemy[];
const shop = bestiary.shop as unknown as ShopItem[];

describe("bestiario", () => {
  it("trae 8 encuentros, 4 agentes y 4 humanos", () => {
    expect(enemies).toHaveLength(8);
    expect(enemies.filter((e) => e.isAgent)).toHaveLength(4);
    expect(enemies.filter((e) => !e.isAgent)).toHaveLength(4);
  });

  it("no repite ids ni nombres", () => {
    expect(new Set(enemies.map((e) => e.id)).size).toBe(enemies.length);
    expect(new Set(enemies.map((e) => e.name)).size).toBe(enemies.length);
  });

  it("respeta longitudes y estadísticas", () => {
    for (const e of enemies) {
      expect(e.text.length).toBeGreaterThanOrEqual(60);
      expect(e.text.length).toBeLessThanOrEqual(240);
      expect(e.tell.length).toBeGreaterThanOrEqual(20);
      expect(e.tell.length).toBeLessThanOrEqual(140);
      expect(e.hp).toBeGreaterThanOrEqual(1);
      expect(e.atk).toBeGreaterThanOrEqual(0);
      expect(e.reward).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("tienda", () => {
  it("incluye rodillos, curación y vida máxima", () => {
    expect(shop.some((i) => i.kind === "reel")).toBe(true);
    expect(shop.some((i) => i.kind === "heal")).toBe(true);
    expect(shop.some((i) => i.kind === "max-hp")).toBe(true);
  });

  it("los rodillos de tienda son válidos y no repite ids", () => {
    expect(new Set(shop.map((i) => i.id)).size).toBe(shop.length);
    for (const item of shop) {
      if (item.kind === "reel") {
        expect(item.reel && REELS.includes(item.reel)).toBe(true);
      }
      expect(item.cost).toBeGreaterThan(0);
      expect(item.power).toBeGreaterThan(0);
    }
  });
});
