const SAMPLE = {
  name: "Marta",
  handle: "marta_r",
  avatar: "🌿",
  time: "hace 2 h",
  text: "He puesto la lavadora a las 23:40 porque el anuncio del detergente decía «hasta 40 grados» y yo llevo toda la vida lavando a 30. Ahora tengo una crisis existencial con el tambor.",
  likes: 34,
  replies: 5,
  reposts: 2,
};

export default function App() {
  return (
    <main className="min-h-dvh bg-ink text-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[640px] flex-col px-5 pb-16 pt-6">
        <header className="flex items-center justify-between border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          <span className="flex items-center gap-2">
            <span className="inline-block size-1.5 animate-pulse rounded-full bg-human" />
            señal activa
          </span>
          <span>día 01 · 2026</span>
        </header>

        <section className="pt-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-human">
            humanos en línea: 1
          </p>
          <h1 className="mt-4 font-display text-[clamp(3.2rem,14vw,6.5rem)] leading-[0.86] tracking-[-0.03em]">
            El último
            <br />
            <em className="text-human">humano</em>
          </h1>
          <p className="mt-6 max-w-[46ch] text-pretty text-[15px] leading-relaxed text-muted">
            Doce publicaciones. Unas son de personas. Otras, de agentes. Marca las
            que creas reales y comparte tu resultado sin destriparlo.
          </p>
        </section>

        <section className="pt-10">
          <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            <span>vista previa</span>
            <span>01 / 12</span>
          </div>

          <article className="rounded-2xl border border-line bg-ink-2 p-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-full bg-ink-3 text-lg">
                {SAMPLE.avatar}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-paper">
                  {SAMPLE.name} <span className="text-dim">@{SAMPLE.handle}</span>
                </p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-dim">
                  {SAMPLE.time}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-paper/90">{SAMPLE.text}</p>

            <div className="mt-4 flex items-center gap-5 border-t border-line pt-3 font-mono text-[10px] text-dim">
              <span>♥ {SAMPLE.likes}</span>
              <span>↺ {SAMPLE.reposts}</span>
              <span>◌ {SAMPLE.replies}</span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="rounded-xl border border-line bg-ink-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-muted hover:text-paper"
              >
                humano
              </button>
              <button
                type="button"
                className="rounded-xl border border-human/40 bg-human/10 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-human transition-colors hover:bg-human/15"
              >
                agente
              </button>
            </div>
          </article>
        </section>

        <footer className="mt-auto pt-12 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
          andamiaje listo · tarea 1.1
        </footer>
      </div>
    </main>
  );
}
