export type TellKind =
  | "vivencia"
  | "lexico"
  | "estructura"
  | "demasiado-perfecto"
  | "demasiado-util"
  | "error-humano"
  | "contexto";

export type Post = {
  id: string;
  author: { handle: string; name: string; avatar: string };
  text: string;
  meta: { time: string; likes: number; replies: number; reposts: number };
  isHuman: boolean;
  tell: string;
  tellKind: TellKind;
};

export type Puzzle = {
  day: number;
  date: string;
  items: Post[];
};

export type Votes = Record<string, boolean>;

export type Rank = {
  id: string;
  label: string;
  blurb: string;
};

export type Result = {
  puzzle: Puzzle;
  votes: Votes;
  correct: number;
  total: number;
  correctHuman: number;
  correctAgent: number;
  perItem: Array<{ id: string; correct: boolean }>;
  rank: Rank;
};
