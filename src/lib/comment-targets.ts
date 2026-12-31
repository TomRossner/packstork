/** What a comment can be about, and the TripComment column that says so. */
const COLUMNS = {
  activity: "activityId",
  plan: "scheduleItemId",
  stay: "stayId",
  flight: "flightId",
  transport: "transportId",
  poll: "pollId",
} as const;

export type CommentKind = keyof typeof COLUMNS;
export type CommentKey = `${CommentKind}-${string}`;
type CommentRow = Record<(typeof COLUMNS)[CommentKind], string | null>;

export const COMMENT_MAX = 1000;

const KINDS = Object.keys(COLUMNS) as CommentKind[];
export const commentColumn = (kind: CommentKind) => COLUMNS[kind];

/** "activity-<id>" as its parts, or null. */
export function readCommentKey(key: unknown): { kind: CommentKind; id: string } | null {
  if (typeof key !== "string") return null;
  const dash = key.indexOf("-");
  const kind = KINDS.find((one) => one === key.slice(0, dash));
  const id = key.slice(dash + 1);
  return kind && /^[a-z0-9]{1,64}$/i.test(id) ? { kind, id } : null;
}

/** The key of what a saved comment is about. */
export function commentKeyOf(row: CommentRow): CommentKey | null {
  const kind = KINDS.find((one) => row[COLUMNS[one]]);
  return kind ? `${kind}-${row[COLUMNS[kind]]}` : null;
}

/** The page the thing is on, opened at its comments. `commentId` ties a notice to its comment, so both can go together. */
export function commentHref(tripId: string, kind: CommentKind, id: string, commentId: string) {
  const page = kind === "poll" ? "votes" : kind === "stay" ? "stays" : "schedule";
  return `/trips/${tripId}/${page}?comments=${kind}-${id}&c=${commentId}`;
}
