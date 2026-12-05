import { buildShareGrid } from "../game/share";
import type { Result } from "../game/types";

type Props = {
  result: Result;
  streak: number;
  onShare: () => void;
  copied: boolean;
};

export function ResultPanel({ result, streak, onShare, copied }: Props) {
  const cells = Array.from(buildShareGrid(result));
  const rows = [cells.slice(0, 6).join(""), cells.slice(6).join("")];

  return (
    <section
      aria-labelledby="resultado"
      className="animate-rise rounded-2xl border border-human/25 bg-human/[0.04] p-5 sm:p-6"
    >
      <p
        id="resultado"
        className="font-mono text-[10px] uppercase tracking-[0.28em] text-human"
      >
        resultado del día
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
        <p className="font-display text-6xl leading-none tracking-tight text-paper">
          {result.correct}
          <span className="text-2xl text-dim">/{result.total}</span>
        </p>
        <div className="pb-1">
          <p className="font-display text-2xl leading-none text-human">{result.rank.label}</p>
          <p className="mt-1 text-[13px] text-muted">{result.rank.blurb}</p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-line bg-ink/60 p-4">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
          <span>tu grid</span>
          <span>racha {streak}</span>
        </div>
        <p className="mt-2 font-mono text-xl leading-relaxed tracking-[0.18em]">
          {rows[0]}
          <br />
          {rows[1]}
        </p>
      </div>

      <button
        type="button"
        onClick={onShare}
        className="mt-4 w-full rounded-xl bg-human px-4 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-90"
      >
        {copied ? "copiado ✓" : "compartir resultado"}
      </button>

      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
        mañana hay otro feed
      </p>
    </section>
  );
}
