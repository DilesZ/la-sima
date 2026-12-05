import { useCallback, useEffect, useState } from "react";
import { resolveRead, resolveTurn, startBattle } from "./combat";
import { runEnemies, shopItems } from "./content";
import { randomSeed, spinReels } from "./rng";
import { RUN_DEFAULTS, buy, clearRoom, createRun } from "./run";
import type {
  Battle,
  Enemy,
  ReadChoice,
  Reel,
  Run,
  ShopItem,
} from "./types";

export type Phase = "intro" | "read" | "battle" | "reveal" | "shop" | "end";

export type Notice = {
  tone: "human" | "agent" | "win" | "lose";
  title: string;
  body: string;
};

type State = {
  phase: Phase;
  run: Run;
  rooms: Enemy[];
  index: number;
  enemy: Enemy | null;
  battle: Battle | null;
  notice: Notice | null;
  reels: Reel[];
  shop: ShopItem[];
  seed: number;
};

export type Rogue = State & {
  start: () => void;
  read: (choice: ReadChoice) => void;
  spin: () => void;
  next: () => void;
  descend: () => void;
  purchase: (item: ShopItem) => void;
  restart: () => void;
};

const initialState = (): State => ({
  phase: "intro",
  run: createRun(),
  rooms: [],
  index: 0,
  enemy: null,
  battle: null,
  notice: null,
  reels: [],
  shop: shopItems(),
  seed: 0,
});

const STORAGE_KEY = "sima-run-v1";

/** Recupera una run a medias. Devuelve null si no hay nada válido o ya terminó. */
function loadSaved(): State | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as State;
    if (!saved || !saved.run || !Array.isArray(saved.rooms)) return null;
    if (saved.phase === "intro" || saved.phase === "end") return null;
    if (!Array.isArray(saved.shop) || saved.shop.length === 0) return null;
    return saved;
  } catch {
    return null;
  }
}

export function useRogue(): Rogue {
  const [state, setState] = useState<State>(() => loadSaved() ?? initialState());

  useEffect(() => {
    try {
      if (state.phase === "intro" || state.phase === "end") {
        window.localStorage.removeItem(STORAGE_KEY);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* sin almacenamiento: la run vive solo en memoria */
    }
  }, [state]);

  const start = useCallback(() => {
    const seed = randomSeed();
    const rooms = runEnemies(seed, RUN_DEFAULTS.rooms);
    setState({
      phase: "read",
      run: createRun(),
      rooms,
      index: 0,
      enemy: rooms[0],
      battle: null,
      notice: null,
      reels: [],
      shop: shopItems(),
      seed,
    });
  }, []);

  const read = useCallback((choice: ReadChoice) => {
    setState((prev) => {
      if (prev.phase !== "read" || !prev.enemy) return prev;
      const result = resolveRead(prev.run, prev.enemy, choice);

      if (result.run.status === "lost") {
        return {
          ...prev,
          run: result.run,
          phase: "end",
          notice: { tone: "lose", title: "Has caído", body: result.message },
        };
      }

      if (result.engage) {
        return {
          ...prev,
          run: result.run,
          battle: startBattle(result.run, prev.enemy, result.advantage),
          phase: "battle",
          notice: null,
        };
      }

      const run = clearRoom(result.run, prev.rooms.length);
      const saved = result.outcome === "correct-human";
      return {
        ...prev,
        run,
        phase: "reveal",
        notice: {
          tone: saved ? "human" : "agent",
          title: saved ? "Alma salvada" : "Has matado a un humano",
          body: `${result.message} ${prev.enemy.tell}`,
        },
      };
    });
  }, []);

  const spin = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== "battle" || !prev.battle) return prev;
      const reels = spinReels(prev.run.loadout, Math.random, 3);
      const result = resolveTurn(prev.battle, reels);

      if (result.dead) {
        return {
          ...prev,
          run: result.battle.run,
          battle: result.battle,
          reels,
          phase: "end",
          notice: {
            tone: "lose",
            title: "La sima te reclama",
            body: "Tus rodillos se han detenido para siempre.",
          },
        };
      }

      if (result.killed) {
        const run = clearRoom(result.battle.run, prev.rooms.length);
        return {
          ...prev,
          run,
          battle: result.battle,
          reels,
          phase: "reveal",
          notice: {
            tone: "win",
            title: "Encuentro superado",
            body: `${prev.enemy?.name ?? "La voz"} cae. +${
              result.spin.gold + (prev.enemy?.reward ?? 0)
            } de oro. ${prev.enemy?.tell ?? ""}`,
          },
        };
      }

      return { ...prev, run: result.battle.run, battle: result.battle, reels };
    });
  }, []);

  const next = useCallback(() => {
    setState((prev) => {
      if (prev.run.status === "won") {
        return {
          ...prev,
          phase: "end",
          notice: {
            tone: "win",
            title: "La sima está en silencio",
            body: "Has llegado al final. Por ahora.",
          },
        };
      }
      return { ...prev, phase: "shop", notice: null };
    });
  }, []);

  const descend = useCallback(() => {
    setState((prev) => {
      const index = prev.index + 1;
      const enemy = prev.rooms[index] ?? null;
      if (!enemy) return { ...prev, phase: "end" };
      return {
        ...prev,
        index,
        enemy,
        phase: "read",
        battle: null,
        notice: null,
        reels: [],
      };
    });
  }, []);

  const purchase = useCallback((item: ShopItem) => {
    setState((prev) => ({ ...prev, run: buy(prev.run, item) }));
  }, []);

  return {
    ...state,
    start,
    read,
    spin,
    next,
    descend,
    purchase,
    restart: start,
  };
}
