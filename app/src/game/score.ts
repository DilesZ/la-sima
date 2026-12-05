import type { Puzzle, Rank, Result, Votes } from "./types";

export const RANKS: Rank[] = [
  { id: "turista", label: "Turista", blurb: "Te han colado casi todo. Bienvenido al feed." },
  { id: "observador", label: "Observador", blurb: "Ves algo, pero los agentes van un paso por delante." },
  { id: "detector", label: "Detector", blurb: "Distinguir se te da mejor que a la media." },
  { id: "casi-humano", label: "Casi humano", blurb: "Solo un par de detalles se te escaparon." },
  { id: "ultimo-humano", label: "El último humano", blurb: "Nada se te escapa. Aún queda alguien real." },
];

export function rankFor(correct: number, total: number): Rank {
  if (total <= 0) return RANKS[0];
  if (correct >= total) return RANKS[4];
  if (correct >= total - 2) return RANKS[3];
  if (correct >= Math.ceil(total * 0.6)) return RANKS[2];
  if (correct >= Math.ceil(total * 0.3)) return RANKS[1];
  return RANKS[0];
}

export function score(puzzle: Puzzle, votes: Votes): Result {
  const perItem = puzzle.items.map((item) => ({
    id: item.id,
    correct: votes[item.id] === item.isHuman,
  }));

  const correct = perItem.filter((entry) => entry.correct).length;
  const correctHuman = puzzle.items.filter(
    (item) => item.isHuman && votes[item.id] === true,
  ).length;
  const correctAgent = puzzle.items.filter(
    (item) => !item.isHuman && votes[item.id] === false,
  ).length;

  return {
    puzzle,
    votes,
    correct,
    total: puzzle.items.length,
    correctHuman,
    correctAgent,
    perItem,
    rank: rankFor(correct, puzzle.items.length),
  };
}
