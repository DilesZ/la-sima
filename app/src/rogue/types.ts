export type Reel = "daga" | "escudo" | "moneda" | "pocion" | "reliquia";

export const REELS: readonly Reel[] = [
  "daga",
  "escudo",
  "moneda",
  "pocion",
  "reliquia",
];

export type Enemy = {
  id: string;
  name: string;
  avatar: string;
  text: string;
  tell: string;
  isAgent: boolean;
  hp: number;
  atk: number;
  reward: number;
};

export type ShopItem = {
  id: string;
  name: string;
  desc: string;
  kind: "reel" | "heal" | "max-hp" | "forge";
  cost: number;
  power: number;
  reel?: Reel;
};

export type RunStatus = "playing" | "won" | "lost";

export type Run = {
  hp: number;
  maxHp: number;
  gold: number;
  loadout: Reel[];
  room: number;
  spared: number;
  exposed: number;
  mistakes: number;
  status: RunStatus;
};

export type SpinResult = {
  reels: Reel[];
  damage: number;
  block: number;
  gold: number;
  heal: number;
  lost: number;
  doubled: boolean;
};

export type ReadChoice = "humano" | "agente";

export type ReadOutcome =
  | "correct-agent"
  | "correct-human"
  | "wrong-human"
  | "wrong-agent";

export type ReadResult = {
  run: Run;
  outcome: ReadOutcome;
  engage: boolean;
  advantage: boolean;
  message: string;
};

export type Battle = {
  run: Run;
  enemy: Enemy;
  enemyHp: number;
  advantage: boolean;
  turn: number;
  log: string[];
  status: "fighting" | "won" | "lost";
};

export type TurnResult = {
  battle: Battle;
  spin: SpinResult;
  killed: boolean;
  dead: boolean;
};
