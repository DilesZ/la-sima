import type { Reel, Run, ShopItem } from "./types";

export const RUN_DEFAULTS = {
  rooms: 8,
  hp: 12,
  gold: 0,
  loadout: ["daga", "escudo", "moneda"] as Reel[],
} as const;

export function createRun(over: Partial<Run> = {}): Run {
  return {
    hp: RUN_DEFAULTS.hp,
    maxHp: RUN_DEFAULTS.hp,
    gold: RUN_DEFAULTS.gold,
    loadout: [...RUN_DEFAULTS.loadout],
    room: 0,
    spared: 0,
    exposed: 0,
    mistakes: 0,
    status: "playing",
    ...over,
  };
}

/** Marca la sala actual como superada; gana al salir de la última. */
export function clearRoom(
  run: Run,
  roomCount: number = RUN_DEFAULTS.rooms,
): Run {
  if (run.status !== "playing") return run;
  const room = run.room + 1;
  return { ...run, room, status: room >= roomCount ? "won" : "playing" };
}

export function canBuy(run: Run, item: ShopItem): boolean {
  return run.status === "playing" && run.gold >= item.cost;
}

/** Compra un objeto de tienda. Si no se puede pagar, no cambia nada. */
export function buy(run: Run, item: ShopItem): Run {
  if (!canBuy(run, item)) return run;

  const next: Run = {
    ...run,
    gold: run.gold - item.cost,
    loadout: [...run.loadout],
  };

  switch (item.kind) {
    case "reel":
      if (item.reel) next.loadout.push(item.reel);
      break;
    case "heal":
      next.hp = Math.min(next.maxHp, next.hp + item.power);
      break;
    case "max-hp":
      next.maxHp += item.power;
      next.hp += item.power;
      break;
  }

  return next;
}
