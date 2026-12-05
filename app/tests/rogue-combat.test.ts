import { describe, expect, it } from "vitest";
import type { Enemy, Reel, Run } from "../src/rogue/types";
import {
  CONFIG,
  countReels,
  resolveRead,
  resolveSpin,
  resolveTurn,
  startBattle,
} from "../src/rogue/combat";
import { mulberry32, spinReels } from "../src/rogue/rng";

const enemy = (over: Partial<Enemy> = {}): Enemy => ({
  id: "e1",
  name: "La Ahorcada",
  avatar: "🪢",
  text: "texto del encuentro",
  tell: "su cuerda cruje dos veces antes de atacar",
  isAgent: true,
  hp: 12,
  atk: 4,
  reward: 5,
  ...over,
});

const run = (over: Partial<Run> = {}): Run => ({
  hp: 12,
  maxHp: 12,
  gold: 0,
  loadout: ["daga", "escudo", "moneda"],
  room: 0,
  spared: 0,
  exposed: 0,
  mistakes: 0,
  status: "playing",
  ...over,
});

describe("resolveSpin", () => {
  it("cuenta los rodillos", () => {
    const c = countReels(["daga", "daga", "reliquia"]);
    expect(c.daga).toBe(2);
    expect(c.reliquia).toBe(1);
    expect(c.escudo).toBe(0);
  });

  it("tres dagas hacen 9 de daño", () => {
    const s = resolveSpin(["daga", "daga", "daga"], enemy());
    expect(s.damage).toBe(3 * CONFIG.DAGA_DMG);
    expect(s.doubled).toBe(false);
  });

  it("una reliquia duplica el daño de las dagas", () => {
    const s = resolveSpin(["daga", "daga", "reliquia"], enemy());
    expect(s.damage).toBe(2 * CONFIG.DAGA_DMG * 2);
    expect(s.doubled).toBe(true);
  });

  it("la ventaja suma daño y reduce el ataque enemigo", () => {
    const s = resolveSpin(["daga", "daga", "daga"], enemy({ atk: 4 }), true);
    expect(s.damage).toBe(3 * CONFIG.DAGA_DMG + CONFIG.ADVANTAGE_BONUS);
    expect(s.lost).toBe(4 - CONFIG.ADVANTAGE_ATK);
  });

  it("escudos bloquean, monedas dan oro y pociones curan", () => {
    const s = resolveSpin(["escudo", "escudo", "moneda"], enemy({ atk: 4 }));
    expect(s.block).toBe(2 * CONFIG.SHIELD_BLOCK);
    expect(s.gold).toBe(CONFIG.COIN_GOLD);
    expect(s.lost).toBe(0);

    const heal = resolveSpin(["pocion", "pocion", "daga"], enemy());
    expect(heal.heal).toBe(2 * CONFIG.POTION_HEAL);
  });

  it("el daño recibido nunca es negativo", () => {
    const s = resolveSpin(["escudo", "escudo", "escudo"], enemy({ atk: 2 }));
    expect(s.lost).toBe(0);
  });
});

describe("resolveRead", () => {
  it("acierta un agente: desenmascara y da ventaja", () => {
    const r = resolveRead(run(), enemy({ isAgent: true }), "agente");
    expect(r.outcome).toBe("correct-agent");
    expect(r.engage).toBe(true);
    expect(r.advantage).toBe(true);
    expect(r.run.exposed).toBe(1);
    expect(r.run.hp).toBe(12);
  });

  it("acierta un humano: lo perdona, gana oro y cura", () => {
    const r = resolveRead(
      run({ hp: 11 }),
      enemy({ isAgent: false, reward: 7 }),
      "humano",
    );
    expect(r.outcome).toBe("correct-human");
    expect(r.engage).toBe(false);
    expect(r.run.spared).toBe(1);
    expect(r.run.gold).toBe(7);
    expect(r.run.hp).toBe(12);
  });

  it("ataca a un humano: pierde vida y oro", () => {
    const r = resolveRead(
      run({ gold: 8 }),
      enemy({ isAgent: false }),
      "agente",
    );
    expect(r.outcome).toBe("wrong-human");
    expect(r.engage).toBe(false);
    expect(r.run.hp).toBe(12 - CONFIG.WRONG_HUMAN_HP);
    expect(r.run.gold).toBe(8 - CONFIG.WRONG_HUMAN_GOLD);
    expect(r.run.mistakes).toBe(1);
  });

  it("perdona a un agente: golpe gratis y combate sin ventaja", () => {
    const r = resolveRead(run(), enemy({ isAgent: true, atk: 4 }), "humano");
    expect(r.outcome).toBe("wrong-agent");
    expect(r.engage).toBe(true);
    expect(r.advantage).toBe(false);
    expect(r.run.hp).toBe(12 - 4);
    expect(r.run.mistakes).toBe(1);
  });

  it("si el error deja la vida a cero, la run se pierde", () => {
    const r = resolveRead(
      run({ hp: 1 }),
      enemy({ isAgent: false }),
      "agente",
    );
    expect(r.run.status).toBe("lost");
  });
});

describe("resolveTurn", () => {
  it("mata al enemigo y no recibe contraataque", () => {
    const battle = startBattle(run(), enemy({ hp: 3, reward: 5 }), false);
    const result = resolveTurn(battle, ["daga", "daga", "daga"]);
    expect(result.killed).toBe(true);
    expect(result.battle.enemyHp).toBe(0);
    expect(result.battle.status).toBe("won");
    expect(result.battle.run.hp).toBe(12);
    expect(result.battle.run.gold).toBe(5);
  });

  it("si no muere, el enemigo contraataca", () => {
    const battle = startBattle(run(), enemy({ hp: 20, atk: 4 }), false);
    const result = resolveTurn(battle, ["daga", "daga", "daga"]);
    expect(result.killed).toBe(false);
    expect(result.battle.run.hp).toBe(12 - 4);
  });

  it("los escudos evitan el contraataque", () => {
    const battle = startBattle(run(), enemy({ hp: 20, atk: 3 }), false);
    const result = resolveTurn(battle, ["escudo", "escudo", "daga"]);
    expect(result.battle.run.hp).toBe(12);
  });

  it("la curación respeta el máximo de vida", () => {
    const battle = startBattle(
      run({ hp: 11 }),
      enemy({ hp: 20, atk: 0 }),
      false,
    );
    const result = resolveTurn(battle, ["pocion", "pocion", "pocion"]);
    expect(result.battle.run.hp).toBe(12);
  });

  it("si la vida llega a cero, la run se pierde", () => {
    const battle = startBattle(
      run({ hp: 3 }),
      enemy({ hp: 20, atk: 5 }),
      false,
    );
    const result = resolveTurn(battle, ["moneda", "moneda", "moneda"]);
    expect(result.dead).toBe(true);
    expect(result.battle.status).toBe("lost");
    expect(result.battle.run.hp).toBe(0);
    expect(result.battle.run.status).toBe("lost");
  });

  it("registra cada giro y avanza el turno", () => {
    const battle = startBattle(run(), enemy({ hp: 20, atk: 1 }), false);
    const first = resolveTurn(battle, ["daga", "daga", "daga"]);
    const second = resolveTurn(first.battle, ["daga", "daga", "daga"]);
    expect(second.battle.turn).toBe(3);
    expect(second.battle.log).toHaveLength(2);
  });

  it("no sigue girando si la batalla ya terminó", () => {
    const battle = startBattle(run(), enemy({ hp: 1 }), false);
    const won = resolveTurn(battle, ["daga", "daga", "daga"]).battle;
    const after = resolveTurn(won, ["daga", "daga", "daga"]);
    expect(after.battle.turn).toBe(won.turn);
    expect(after.killed).toBe(false);
  });
});

describe("rng", () => {
  it("el mismo seed produce la misma secuencia", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];
    expect(seqA).toEqual(seqB);
  });

  it("spinReels devuelve la cantidad pedida y solo rodillos del loadout", () => {
    const loadout: Reel[] = ["daga", "escudo", "moneda"];
    const reels = spinReels(loadout, mulberry32(7), 3);
    expect(reels).toHaveLength(3);
    expect(reels.every((r) => loadout.includes(r))).toBe(true);
  });

  it("un loadout vacío no rompe", () => {
    expect(spinReels([], mulberry32(1), 3)).toEqual([]);
  });
});
