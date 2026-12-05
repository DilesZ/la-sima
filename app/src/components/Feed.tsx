import type { Post } from "../game/types";
import { PostCard } from "./PostCard";

type Props = {
  items: Post[];
  votes: Record<string, boolean>;
  revealed: boolean;
  perItem: Record<string, boolean>;
  onVote: (id: string, value: boolean) => void;
};

export function Feed({ items, votes, revealed, perItem, onVote }: Props) {
  return (
    <div className="space-y-3">
      {items.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          index={index}
          vote={votes[post.id]}
          revealed={revealed}
          correct={perItem[post.id] ?? false}
          onVote={onVote}
        />
      ))}
    </div>
  );
}
