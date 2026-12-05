import bestiary from "../../content/rogue/bestiary.json";
import { mulberry32 } from "./rng";
import type { Enemy, ShopItem } from "./types";

const ENEMIES = bestiary.enemies as unknown as Enemy[];
const SHOP = bestiary.shop as unknown as ShopItem[];

export function allEnemies(): Enemy[] {
  return ENEMIES.map((enemy) => ({ ...enemy }));
}

export function shopItems(): ShopItem[] {
  return SHOP.map((item) => ({ ...item }));
}

/** Mezcla el bestiario con un seed y devuelve `count` encuentros. */
export function runEnemies(seed: number, count = 8): Enemy[] {
  const rng = mulberry32(seed);
  const pool = allEnemies();

  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const out: Enemy[] = [];
  while (out.length < count) out.push(...pool.map((enemy) => ({ ...enemy })));
  return out.slice(0, count);
}
