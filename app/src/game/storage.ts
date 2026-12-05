import type { Votes } from "./types";

const PREFIX = "euh";

export type Streak = { count: number; lastDate: string };

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible: el juego sigue funcionando sin memoria */
  }
}

export function loadDay(date: string): Votes | null {
  const raw = safeGet(`${PREFIX}:day:${date}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Votes;
  } catch {
    return null;
  }
}

export function saveDay(date: string, votes: Votes): void {
  safeSet(`${PREFIX}:day:${date}`, JSON.stringify(votes));
}

export function loadStreak(): Streak | null {
  const raw = safeGet(`${PREFIX}:streak`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Streak;
  } catch {
    return null;
  }
}

export function previousDate(date: string): string {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

export function updateStreak(date: string): number {
  const current = loadStreak();
  if (!current) {
    safeSet(`${PREFIX}:streak`, JSON.stringify({ count: 1, lastDate: date }));
    return 1;
  }
  if (current.lastDate === date) return current.count;
  const count = current.lastDate === previousDate(date) ? current.count + 1 : 1;
  safeSet(`${PREFIX}:streak`, JSON.stringify({ count, lastDate: date }));
  return count;
}

export function streakCount(): number {
  return loadStreak()?.count ?? 0;
}
