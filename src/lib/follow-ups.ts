import { prisma } from "@/lib/prisma";

/** The questions these ones follow up on, by id, to show above them. */
export async function followedQuestions(requests: { followsId: string | null }[]) {
  const ids = requests.flatMap((request) => request.followsId ?? []);
  const followed = ids.length > 0 ? await prisma.assistantRequest.findMany({ where: { id: { in: ids } }, select: { id: true, request: true } }) : [];
  return new Map(followed.map(({ id, request }) => [id, request]));
}
