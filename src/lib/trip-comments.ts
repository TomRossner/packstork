import { commentKeyOf } from "@/lib/comment-targets";
import { prisma } from "@/lib/prisma";

export type CommentView = {
  id: string;
  body: string;
  createdAt: string;
  author: { id: string; name: string; imageKey: string | null };
  canDelete: boolean;
};

/** The trip's comments by what they're about ("stay-<id>"), oldest first. */
export async function loadComments(tripId: string, viewer: { id: string; admin: boolean }) {
  const comments = await prisma.tripComment.findMany({
    where: { tripId },
    orderBy: { createdAt: "asc" },
    include: { user: { select: { id: true, name: true, imageKey: true } } },
  });
  const byKey = new Map<string, CommentView[]>();
  for (const comment of comments) {
    const key = commentKeyOf(comment);
    if (!key) continue;
    byKey.set(key, [
      ...(byKey.get(key) ?? []),
      {
        id: comment.id,
        body: comment.body,
        createdAt: comment.createdAt.toISOString(),
        author: comment.user,
        canDelete: viewer.admin || comment.userId === viewer.id,
      },
    ]);
  }
  return byKey;
}
