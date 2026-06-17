import type { Comment } from "@/lib/types";

export function CommentList({ comments }: { comments: Comment[] }) {
  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <article key={comment.id} className="rounded border border-slate-200 bg-white p-3">
          <p className="mb-2 text-xs text-slate-500">{comment.user?.displayName || `Utilisateur ${comment.userId}`}</p>
          <p className="whitespace-pre-wrap text-sm text-slate-800">{comment.content}</p>
        </article>
      ))}
    </div>
  );
}
