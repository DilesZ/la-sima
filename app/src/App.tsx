import { useMemo, useState } from "react";
import { Feed } from "./components/Feed";
import { ResultPanel } from "./components/ResultPanel";
import { getPuzzle, requestedDate } from "./game/content";
import { score } from "./game/score";
import { buildShareText } from "./game/share";
import { loadDay, saveDay, streakCount, updateStreak } from "./game/storage";
import type { Puzzle, Result, Votes } from "./game/types";

function copyFallback(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

function Game({ puzzle }: { puzzle: Puzzle }) {
  const saved = useMemo(() => loadDay(puzzle.date), [puzzle.date]);
  const [votes, setVotes] = useState<Votes>(saved ?? {});
  const [result, setResult] = useState<Result | null>(saved ? score(puzzle, saved) : null);
  const [streak, setStreak] = useState(streakCount());
  const [copied, setCopied] = useState(false);

  const revealed = result !== null;
  const total = puzzle.items.length;
  const humans = puzzle.items.filter((item) => item.isHuman).length;
  const answered = puzzle.items.filter((item) => votes[item.id] !== undefined).length;
  const perItem = useMemo(
    () => Object.fromEntries((result?.perItem ?? []).map((entry) => [entry.id, entry.correct])),
    [result],
  );

  function vote(id: string, value: boolean) {
    if (revealed) return;
    setVotes((prev) => {
      const next = { ...prev };
      if (next[id] === value) delete next[id];
      else next[id] = value;
      return next;
    });
  }

  function submit() {
    if (answered !== total) return;
    const next = score(puzzle, votes);
    saveDay(puzzle.date, votes);
    setStreak(updateStreak(puzzle.date));
    setResult(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function share() {
    if (!result) return;
    const text = buildShareText(result);
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        copyFallback(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        /* sin portapapeles disponible */
      }
    }
  }

  return (
    <main className="min-h-dvh bg-ink pb-28 text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto w-full max-w-[640px] px-5">
        <header className="flex items-center justify-between border-b border-line py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
          <span className="flex items-center gap-2">
            <span className="inline-block size-1.5 animate-pulse rounded-full bg-human" />
            el último humano
          </span>
          <span>
            día {String(puzzle.day).padStart(2, "0")} · racha {streak}
          </span>
        </header>

        <section className="pb-8 pt-9">
          <h1 className="font-display text-[clamp(2.6rem,10vw,4.6rem)] leading-[0.9] tracking-[-0.03em]">
            El último <em className="text-human">humano</em>
          </h1>
          <p className="mt-3 max-w-[52ch] text-[14px] leading-relaxed text-muted">
            Doce publicaciones. Unas son de personas; otras, de agentes. Marca las que
            creas reales. Entre las doce hay <strong className="font-medium text-paper">{humans} humanos</strong>.
          </p>
        </section>

        {result ? (
          <ResultPanel result={result} streak={streak} onShare={share} copied={copied} />
        ) : null}

        <div className={result ? "mt-6" : ""}>
          <Feed
            items={puzzle.items}
            votes={votes}
            revealed={revealed}
            perItem={perItem}
            onVote={vote}
          />
        </div>

        <footer className="mt-10 border-t border-line py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
          sin registro · sin cookies · contenido generado offline
        </footer>
      </div>

      {!revealed ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/85 backdrop-blur">
          <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-4 px-5 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
              {answered}/{total} marcados
            </p>
            <button
              type="button"
              onClick={submit}
              disabled={answered !== total}
              className="rounded-xl bg-human px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink transition-opacity disabled:cursor-not-allowed disabled:bg-ink-3 disabled:text-dim"
            >
              {answered === total ? "enviar" : `faltan ${total - answered}`}
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default function App() {
  const puzzle = useMemo(() => getPuzzle(requestedDate(window.location.search)), []);

  if (!puzzle) {
    return (
      <main className="grid min-h-dvh place-items-center bg-ink p-8 text-center text-paper">
        <p className="font-mono text-sm text-muted">No hay contenido publicado todavía.</p>
      </main>
    );
  }

  return <Game puzzle={puzzle} />;
}
