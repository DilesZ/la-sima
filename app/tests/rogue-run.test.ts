import { describe, expect, it } from "vitest";
import type { ShopItem } from "../src/rogue/types";
import {
  RUN_DEFAULTS,
  buy,
  canBuy,
  clearRoom,
  createRun,
} from "../src/rogue/run";

const shopItem = (over: Partial<ShopItem> = {}): ShopItem => ({
  id: "i1",
  name: "Daga melliza",
  desc: "Una hoja más.",
  kind: "reel",
  cost: 4,
  power: 1,
  reel: "daga",
  ...over,
});

describe("createRun", () => {
  it("arranca con los valores por defecto", () => {
    const run = createRun();
    expect(run.hp).toBe(RUN_DEFAULTS.hp);
    expect(run.maxHp).toBe(RUN_DEFAULTS.hp);
    expect(run.gold).toBe(0);
    expect(run.loadout).toEqual(RUN_DEFAULTS.loadout);
    expect(run.room).toBe(0);
    expect(run.status).toBe("playing");
  });

  it("permite overriding y no comparte el array de loadout", () => {
    const run = createRun({ gold: 9 });
    expect(run.gold).toBe(9);
    run.loadout.push("daga");
    expect(createRun().loadout).toHaveLength(3);
  });
});

describe("clearRoom", () => {
  it("avanza de sala mientras queden", () => {
    const run = clearRoom(createRun({ room: 0 }), 8);
    expect(run.room).toBe(1);
    expect(run.status).toBe("playing");
  });

  it("gana al superar la última sala", () => {
    const run = clearRoom(createRun({ room: 7 }), 8);
    expect(run.room).toBe(8);
    expect(run.status).toBe("won");
  });

  it("no avanza si la run ya terminó", () => {
    const lost = createRun({ room: 3, status: "lost" });
    expect(clearRoom(lost, 8)).toBe(lost);
  });
});

describe("canBuy", () => {
  it("exige oro suficiente y run activa", () => {
    const run = createRun({ gold: 10 });
    expect(canBuy(run, shopItem({ cost: 8 }))).toBe(true);
    expect(canBuy(run, shopItem({ cost: 11 }))).toBe(false);
    expect(canBuy(createRun({ gold: 99, status: "lost" }), shopItem())).toBe(
      false,
    );
  });
});

describe("buy", () => {
  it("añade un rodillo y cobra", () => {
    const run = buy(createRun({ gold: 10 }), shopItem({ cost: 4, reel: "daga" }));
    expect(run.gold).toBe(6);
    expect(run.loadout.filter((r) => r === "daga")).toHaveLength(2);
    expect(run.loadout).toHaveLength(4);
  });

  it("cura sin pasar del máximo", () => {
    const run = buy(
      createRun({ hp: 5, gold: 10 }),
      shopItem({ kind: "heal", cost: 3, power: 4, reel: undefined }),
    );
    expect(run.hp).toBe(9);

    const cap = buy(
      createRun({ hp: 10, gold: 10 }),
      shopItem({ kind: "heal", cost: 3, power: 5, reel: undefined }),
    );
    expect(cap.hp).toBe(12);
  });

  it("sube la vida máxima y la actual", () => {
    const run = buy(
      createRun({ gold: 5 }),
      shopItem({ kind: "max-hp", cost: 5, power: 3, reel: undefined }),
    );
    expect(run.maxHp).toBe(15);
    expect(run.hp).toBe(15);
    expect(run.gold).toBe(0);
  });

  it("no compra sin oro", () => {
    const run = createRun({ gold: 1 });
    expect(buy(run, shopItem({ cost: 4 }))).toEqual(run);
  });
});
