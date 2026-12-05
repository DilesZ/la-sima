import { useEffect, useRef, useState } from "react";
import type { Enemy, Reel, ShopItem } from "./rogue/types";
import type { Rogue } from "./rogue/useRogue";
import { useRogue } from "./rogue/useRogue";

const REEL_ICON: Record<Reel, string> = {
  daga: "🗡️",
  escudo: "🛡️",
  moneda: "🪙",
  pocion: "🧪",
  reliquia: "🔮",
};

const REEL_NAME: Record<Reel, string> = {
  daga: "daga",
  escudo: "escudo",
  moneda: "moneda",
  pocion: "poción",
  reliquia: "reliquia",
};

function HpBar({
  hp,
  maxHp,
  tone = "human",
}: {
  hp: number;
  maxHp: number;
  tone?: "human" | "agent";
}) {
  const pct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  const color = pct <= 33 || tone === "agent" ? "bg-agent" : "bg-human";
  return (
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-3">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function TopBar({ g }: { g: Rogue }) {
  return (
    <header className="sticky top-0 z-20 -mx-5 mb-6 border-b border-line bg-ink/80 px-5 py-3 backdrop-blur">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        <span className="flex items-center gap-2">
          <span className="inline-block size-1.5 animate-pulse rounded-full bg-human" />
          la sima
        </span>
        <span>
          sala {Math.min(g.index + 1, g.rooms.length || 8)}/{g.rooms.length || 8} ·
          oro {g.run.gold}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
          vida
        </span>
        <HpBar hp={g.run.hp} maxHp={g.run.maxHp} />
        <span className="font-mono text-[11px] text-paper">
          {g.run.hp}/{g.run.maxHp}
        </span>
      </div>
    </header>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="pb-10 pt-12">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-agent">
        roguelite · tragaperras
      </p>
      <h1 className="mt-3 font-display text-[clamp(3rem,13vw,5.5rem)] leading-[0.86] tracking-[-0.04em]">
        La <em className="text-human">sima</em>
      </h1>
      <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted">
        Desciendes por una red en ruinas. Cada voz que encuentras puede ser un humano
        escondido o un agente que aprendió a sonar como uno. Léela. Decide. Y si es un
        agente, que los rodillos decidan.
      </p>
      <ul className="mt-5 grid gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
        <li>· 8 salas · 12 de vida · 3 rodillos</li>
        <li>· acierta al humano: oro y un respiro</li>
        <li>· acierta al agente: ventaja en combate</li>
      </ul>
      <button
        type="button"
        onClick={onStart}
        className="mt-7 w-full rounded-xl bg-human px-6 py-4 font-mono text-[12px] uppercase tracking-[0.22em] text-ink transition-opacity hover:opacity-90"
      >
        descender
      </button>
    </section>
  );
}

function Encounter({
  enemy,
  onRead,
}: {
  enemy: Enemy;
  onRead: (choice: "humano" | "agente") => void;
}) {
  return (
    <section>
      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
        encuentro
      </p>
      <article className="animate-rise mt-3 rounded-2xl border border-line bg-ink-2 p-5">
        <header className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-full bg-ink-3 text-xl">
            {enemy.avatar}
          </div>
          <div>
            <p className="font-display text-xl leading-none text-paper">{enemy.name}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
              una voz en la red
            </p>
          </div>
        </header>
        <blockquote className="mt-4 border-l-2 border-line pl-4 text-[15px] leading-relaxed text-paper/90">
          {enemy.text}
        </blockquote>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          <span>vida {enemy.hp}</span>
          <span>ataque {enemy.atk}</span>
          <span>botín {enemy.reward}</span>
        </div>
      </article>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onRead("humano")}
          className="rounded-xl border border-human/40 bg-human/10 py-4 font-mono text-[11px] uppercase tracking-[0.18em] text-human transition-colors hover:bg-human/15"
        >
          humano
        </button>
        <button
          type="button"
          onClick={() => onRead("agente")}
          className="rounded-xl border border-agent/40 bg-agent/10 py-4 font-mono text-[11px] uppercase tracking-[0.18em] text-agent transition-colors hover:bg-agent/15"
        >
          agente
        </button>
      </div>
    </section>
  );
}

function Battle({ g }: { g: Rogue }) {
  const battle = g.battle;
  const [preview, setPreview] = useState<Reel[] | null>(null);
  const [rolling, setRolling] = useState(false);
  const timer = useRef(0);
  const timeout = useRef(0);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      window.clearTimeout(timeout.current);
    },
    [],
  );

  if (!battle) return null;

  const last = battle.log.slice(-3);
  const face = preview ?? g.reels;

  const handleSpin = () => {
    if (rolling) return;
    const pool = g.run.loadout;
    if (pool.length === 0) return;

    setRolling(true);
    setPreview([]);
    timer.current = window.setInterval(() => {
      setPreview(
        Array.from(
          { length: 3 },
          () => pool[Math.floor(Math.random() * pool.length)],
        ),
      );
    }, 70);

    timeout.current = window.setTimeout(() => {
      window.clearInterval(timer.current);
      setPreview(null);
      setRolling(false);
      g.spin();
    }, 620);
  };

  return (
    <section>
      <article className="animate-rise rounded-2xl border border-agent/25 bg-agent/[0.04] p-5">
        <header className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-full bg-ink-3 text-xl">
            {battle.enemy.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3">
              <p className="truncate font-display text-xl leading-none text-paper">
                {battle.enemy.name}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-agent">
                agente
              </p>
            </div>
            <div className="mt-2">
              <HpBar hp={battle.enemyHp} maxHp={battle.enemy.hp} tone="agent" />
            </div>
          </div>
        </header>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{battle.enemy.text}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          <span>
            vida {battle.enemyHp}/{battle.enemy.hp}
          </span>
          <span>ataque {battle.enemy.atk}</span>
          {battle.advantage ? <span className="text-human">ventaja</span> : null}
        </div>
      </article>

      <div className="mt-4 rounded-2xl border border-line bg-ink-2 p-5">
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => {
            const reel = face[i];
            return (
              <div
                key={i}
                role="img"
                aria-label={
                  rolling ? "girando" : reel ? REEL_NAME[reel] : "rodillo pendiente"
                }
                className={`grid h-24 place-items-center rounded-xl border text-5xl ${
                  rolling
                    ? "border-line bg-ink-3"
                    : reel
                      ? "border-human/30 bg-human/5"
                      : "border-line bg-ink-3"
                }`}
              >
                <span
                  className={
                    reel
                      ? rolling
                        ? "leading-none opacity-80"
                        : "animate-pop leading-none"
                      : "font-display text-2xl text-dim"
                  }
                >
                  {reel ? REEL_ICON[reel] : "?"}
                </span>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={handleSpin}
          disabled={rolling}
          className="mt-4 w-full rounded-xl bg-human px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {rolling ? "girando…" : "girar"}
        </button>
        <div
          aria-live="polite"
          className="mt-4 space-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-dim"
        >
          {last.length === 0 ? (
            <p>los rodillos esperan.</p>
          ) : (
            last.map((line, i) => <p key={i}>{line}</p>)
          )}
        </div>
      </div>
    </section>
  );
}

function Reveal({ g }: { g: Rogue }) {
  const notice = g.notice;
  if (!notice) return null;
  const good = notice.tone === "human" || notice.tone === "win";

  return (
    <section className="animate-rise">
      <div
        role="status"
        className={`rounded-2xl border p-6 ${
          good ? "border-human/30 bg-human/[0.05]" : "border-agent/30 bg-agent/[0.05]"
        }`}
      >
        <p
          className={`font-mono text-[10px] uppercase tracking-[0.28em] ${
            good ? "text-human" : "text-agent"
          }`}
        >
          {notice.tone === "win"
            ? "victoria"
            : notice.tone === "lose"
              ? "derrota"
              : "revelación"}
        </p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-paper">
          {notice.title}
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{notice.body}</p>
      </div>
      <button
        type="button"
        onClick={g.next}
        className="mt-4 w-full rounded-xl bg-human px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
      >
        continuar
      </button>
    </section>
  );
}

function Shop({ g }: { g: Rogue }) {
  return (
    <section>
      <div className="flex items-baseline justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted">
          tienda de la sima
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper">
          oro {g.run.gold}
        </p>
      </div>
      <div className="mt-4 space-y-2">
        {g.shop.map((item: ShopItem) => {
          const affordable = g.run.gold >= item.cost;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 p-3"
            >
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-paper">{item.name}</p>
                <p className="text-[12px] text-dim">{item.desc}</p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
                  {item.kind === "reel"
                    ? `rodillo · ${item.reel}`
                    : item.kind === "heal"
                      ? `+${item.power} vida`
                      : `+${item.power} vida máx.`}
                </p>
              </div>
              <button
                type="button"
                disabled={!affordable}
                onClick={() => g.purchase(item)}
                className="shrink-0 rounded-lg border border-human/40 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-human disabled:border-line disabled:text-dim"
              >
                {item.cost} oro
              </button>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={g.descend}
        className="mt-4 w-full rounded-xl bg-human px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
      >
        descender
      </button>
    </section>
  );
}

function useShare(g: Rogue) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const text = [
      `La sima · ${g.run.status === "won" ? "victoria" : "caída"} · ${g.run.room}/${g.rooms.length} salas`,
      `${g.run.spared} almas salvadas · ${g.run.exposed} agentes vistos · ${g.run.mistakes} errores`,
      `${g.run.hp}/${g.run.maxHp} vida · ${g.run.gold} oro`,
      window.location.origin,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* sin portapapeles */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return { copy, copied };
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-ink-2 p-3">
      <dt className="text-dim">{label}</dt>
      <dd className="mt-1 font-display text-2xl text-paper">{value}</dd>
    </div>
  );
}

function End({ g }: { g: Rogue }) {
  const won = g.run.status === "won";
  const share = useShare(g);

  return (
    <section className="animate-rise">
      <h2 className="font-display text-4xl leading-none tracking-tight text-paper">
        {won ? (
          <>
            La sima <em className="text-human">calló</em>
          </>
        ) : (
          <>
            Has <em className="text-agent">caído</em>
          </>
        )}
      </h2>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">{g.notice?.body}</p>
      <dl className="mt-5 grid grid-cols-2 gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
        <Stat label="salas" value={`${g.run.room}/${g.rooms.length}`} />
        <Stat label="oro" value={String(g.run.gold)} />
        <Stat label="almas salvadas" value={String(g.run.spared)} />
        <Stat label="agentes vistos" value={String(g.run.exposed)} />
        <Stat label="errores" value={String(g.run.mistakes)} />
        <Stat label="vida" value={`${g.run.hp}/${g.run.maxHp}`} />
      </dl>
      <button
        type="button"
        onClick={share.copy}
        className="mt-5 w-full rounded-xl bg-human px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-opacity hover:opacity-90"
      >
        {share.copied ? "copiado ✓" : "compartir run"}
      </button>
      <button
        type="button"
        onClick={g.restart}
        className="mt-2 w-full rounded-xl border border-line px-4 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-paper"
      >
        otra run
      </button>
    </section>
  );
}

export default function App() {
  const g = useRogue();

  return (
    <main className="min-h-dvh bg-ink pb-16 text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="relative mx-auto w-full max-w-[680px] px-5">
        {g.phase !== "intro" ? <TopBar g={g} /> : null}
        {g.phase === "intro" ? <Intro onStart={g.start} /> : null}
        {g.phase === "read" && g.enemy ? (
          <Encounter enemy={g.enemy} onRead={g.read} />
        ) : null}
        {g.phase === "battle" ? <Battle g={g} /> : null}
        {g.phase === "reveal" ? <Reveal g={g} /> : null}
        {g.phase === "shop" ? <Shop g={g} /> : null}
        {g.phase === "end" ? <End g={g} /> : null}
        <footer className="mt-10 border-t border-line py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
          sin registro · sin cookies · contenido generado offline
        </footer>
      </div>
    </main>
  );
}
