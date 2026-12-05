import type {
  Battle,
  Enemy,
  ReadChoice,
  ReadResult,
  Reel,
  Run,
  SpinResult,
  TurnResult,
} from "./types";

export const CONFIG = {
  DAGA_DMG: 3,
  SHIELD_BLOCK: 2,
  COIN_GOLD: 1,
  POTION_HEAL: 2,
  REELS_PER_SPIN: 3,
  ADVANTAGE_BONUS: 2,
  ADVANTAGE_ATK: 1,
  WRONG_HUMAN_HP: 2,
  WRONG_HUMAN_GOLD: 5,
  SPARE_HEAL: 1,
} as const;

export function countReels(reels: readonly Reel[]): Record<Reel, number> {
  const counts: Record<Reel, number> = {
    daga: 0,
    escudo: 0,
    moneda: 0,
    pocion: 0,
    reliquia: 0,
  };
  for (const reel of reels) counts[reel] += 1;
  return counts;
}

/** Aplica un giro de rodillos contra un enemigo. No muta nada. */
export function resolveSpin(
  reels: readonly Reel[],
  enemy: Enemy,
  advantage = false,
): SpinResult {
  const counts = countReels(reels);
  const doubled = counts.reliquia > 0;
  const damage =
    counts.daga * CONFIG.DAGA_DMG * (doubled ? 2 : 1) +
    (advantage ? CONFIG.ADVANTAGE_BONUS : 0);
  const block = counts.escudo * CONFIG.SHIELD_BLOCK;
  const gold = counts.moneda * CONFIG.COIN_GOLD;
  const heal = counts.pocion * CONFIG.POTION_HEAL;
  const atk = Math.max(0, enemy.atk - (advantage ? CONFIG.ADVANTAGE_ATK : 0));
  const lost = Math.max(0, atk - block);

  return {
    reels: [...reels],
    damage,
    block,
    gold,
    heal,
    lost,
    doubled,
  };
}

/**
 * Fase de lectura: el jugador decide si el encuentro es humano o agente.
 * Devuelve la run actualizada y si arranca combate (y con qué ventaja).
 */
export function resolveRead(
  run: Run,
  enemy: Enemy,
  choice: ReadChoice,
): ReadResult {
  if (choice === "agente") {
    if (enemy.isAgent) {
      return {
        run: { ...run, exposed: run.exposed + 1 },
        outcome: "correct-agent",
        engage: true,
        advantage: true,
        message: `Lo has desenmascarado. ${enemy.tell}`,
      };
    }
    const hp = Math.max(0, run.hp - CONFIG.WRONG_HUMAN_HP);
    return {
      run: {
        ...run,
        hp,
        gold: Math.max(0, run.gold - CONFIG.WRONG_HUMAN_GOLD),
        mistakes: run.mistakes + 1,
        status: hp <= 0 ? "lost" : run.status,
      },
      outcome: "wrong-human",
      engage: false,
      advantage: false,
      message: "Has atacado a un humano. La culpa pesa y te cuesta oro.",
    };
  }

  if (!enemy.isAgent) {
    return {
      run: {
        ...run,
        gold: run.gold + enemy.reward,
        spared: run.spared + 1,
        hp: Math.min(run.maxHp, run.hp + CONFIG.SPARE_HEAL),
      },
      outcome: "correct-human",
      engage: false,
      advantage: false,
      message: `Era humano. Te deja ${enemy.reward} de oro y un respiro.`,
    };
  }

  const hp = Math.max(0, run.hp - enemy.atk);
  return {
    run: {
      ...run,
      hp,
      mistakes: run.mistakes + 1,
      status: hp <= 0 ? "lost" : run.status,
    },
    outcome: "wrong-agent",
    engage: true,
    advantage: false,
    message: "Era un agente. Te golpea antes de que puedas girar.",
  };
}

export function startBattle(run: Run, enemy: Enemy, advantage: boolean): Battle {
  return {
    run,
    enemy,
    enemyHp: enemy.hp,
    advantage,
    turn: 1,
    log: [],
    status: "fighting",
  };
}

/** Resuelve un turno completo: tu giro, daño, curación y contraataque. */
export function resolveTurn(battle: Battle, reels: readonly Reel[]): TurnResult {
  const spin = resolveSpin(reels, battle.enemy, battle.advantage);

  if (battle.status !== "fighting") {
    return { battle, spin, killed: false, dead: false };
  }

  const enemyHp = Math.max(0, battle.enemyHp - spin.damage);
  const killed = enemyHp <= 0;
  const healed = Math.min(battle.run.maxHp, battle.run.hp + spin.heal);
  const hp = killed ? healed : healed - spin.lost;
  const dead = !killed && hp <= 0;
  const gold =
    battle.run.gold + spin.gold + (killed ? battle.enemy.reward : 0);

  const run: Run = {
    ...battle.run,
    hp: Math.max(0, hp),
    gold,
    status: dead ? "lost" : battle.run.status,
  };

  const status: Battle["status"] = killed ? "won" : dead ? "lost" : "fighting";
  const log = [
    ...battle.log,
    killed
      ? `Giro ${battle.turn}: ${spin.damage} de daño. ${battle.enemy.name} cae.`
      : `Giro ${battle.turn}: ${spin.damage} de daño, recibes ${spin.lost}.`,
  ];

  return {
    battle: { ...battle, run, enemyHp, turn: battle.turn + 1, status, log },
    spin,
    killed,
    dead,
  };
}
