import type { Post } from "../game/types";

type Props = {
  post: Post;
  index: number;
  vote: boolean | undefined;
  revealed: boolean;
  correct: boolean;
  onVote: (id: string, value: boolean) => void;
};

function optionClass(selected: boolean, tone: "human" | "agent"): string {
  const base =
    "rounded-xl border py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors";
  if (!selected) {
    return `${base} border-line bg-ink-3 text-muted hover:border-dim hover:text-paper`;
  }
  return tone === "human"
    ? `${base} border-human/50 bg-human/10 text-human`
    : `${base} border-agent/50 bg-agent/10 text-agent`;
}

export function PostCard({ post, index, vote, revealed, correct, onVote }: Props) {
  const border = revealed
    ? correct
      ? "border-human/30"
      : "border-agent/30"
    : "border-line hover:border-[#34343f]";

  return (
    <article
      className={`animate-rise rounded-2xl border bg-ink-2 p-4 transition-colors sm:p-5 ${border}`}
      style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
    >
      <header className="flex items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-ink-3 text-lg">
          <span aria-hidden="true">{post.author.avatar}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-paper">
            {post.author.name}{" "}
            <span className="font-normal text-dim">@{post.author.handle}</span>
          </p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-dim">
            {post.meta.time}
          </p>
        </div>
      </header>

      <p className="mt-3 text-[15px] leading-relaxed text-paper/90">{post.text}</p>

      <div className="mt-4 flex items-center gap-5 border-t border-line pt-3 font-mono text-[10px] text-dim">
        <span aria-label={`${post.meta.likes} me gusta`}>♥ {post.meta.likes}</span>
        <span aria-label={`${post.meta.reposts} reposts`}>↺ {post.meta.reposts}</span>
        <span aria-label={`${post.meta.replies} respuestas`}>◌ {post.meta.replies}</span>
      </div>

      {revealed ? (
        <div
          className={`mt-4 rounded-xl border p-3 ${
            correct ? "border-human/25 bg-human/5" : "border-agent/25 bg-agent/5"
          }`}
        >
          <p
            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
              correct ? "text-human" : "text-agent"
            }`}
          >
            <span aria-hidden="true">{post.isHuman ? "👤" : "🤖"}</span>{" "}
            {post.isHuman ? "era humano" : "era un agente"} ·{" "}
            {correct ? "acertaste" : "fallaste"}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{post.tell}</p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={vote === true}
            aria-label={`Marcar como humano: ${post.author.name}`}
            className={optionClass(vote === true, "human")}
            onClick={() => onVote(post.id, true)}
          >
            humano
          </button>
          <button
            type="button"
            aria-pressed={vote === false}
            aria-label={`Marcar como agente: ${post.author.name}`}
            className={optionClass(vote === false, "agent")}
            onClick={() => onVote(post.id, false)}
          >
            agente
          </button>
        </div>
      )}
    </article>
  );
}
