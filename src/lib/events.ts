import type { AppSection } from "@/lib/app-sections";
import { reportError } from "@/lib/errors";
import { prisma } from "@/lib/prisma";
import type { StorbertSection } from "@/lib/storbert-sections";

/**
 * Every action that's counted, and all that's kept about it. Only fixed choices and numbers belong here:
 * never a name, a place, or anything someone typed. The Privacy page says so.
 */
export type EventDetails = {
  accountCreated: { how: "email" | "google" };
  sectionOpened: { section: AppSection };
  tripCreated: { how: "manual" | "plan" | "copy"; purpose?: string; tier?: string };
  tripJoined: { how: "invite" | "link" };
  inviteSent: Record<string, never>;
  planStarted: { purpose: string; places: number; adults: number; children: number; dates: string; budget: string; wants: string[]; again: boolean };
  planFinished: { purpose: string; plans: number; seconds: number; failed: boolean };
  /** `section` is where it was asked: a trip section, or "all" on the Ask Storbert page. */
  assistantAsked: { section: StorbertSection | "all" };
  assistantAnswered: { changes: number; seconds: number; failed: boolean };
  assistantApplied: { changes: string[] };
  booked: { kind: string };
  expenseAdded: { phase: string; receipt: boolean };
  fileRead: { kind: "document" | "policy" | "receipt" | "clothing" | "budget" | "booking" | "sort"; outcome: "read" | "failed" | "limit" };
  clothesSuggested: Record<string, never>;
  planShared: Record<string, never>;
  /** Only votes by people with an account: a guest's vote isn't counted as anyone's action. */
  planVoted: Record<string, never>;
  votersInvited: Record<string, never>;
  /** Someone without an account was added to a trip. */
  guestAdded: Record<string, never>;
  /** Travelers were put together to settle up as one; `size` is how many. */
  householdSaved: { size: number };
  payReminderSent: Record<string, never>;
  pollCreated: { kind: string; options: number };
  pollVoted: Record<string, never>;
  pollDecided: Record<string, never>;
  /** `on` is what it was about: a kind of plan, or a vote. */
  commentAdded: { on: string };
  familyLinkOn: Record<string, never>;
  calendarFeedOn: Record<string, never>;
  problemReported: Record<string, never>;
  /** A Premium purchase was confirmed. */
  premiumStarted: Record<string, never>;
};
export type EventName = keyof EventDetails;

/** Counts something a person did. Doesn't hold up or fail the action it's part of. */
export function recordEvent<Name extends EventName>(
  name: Name,
  who: { userId: string; tripId?: string },
  details: EventDetails[Name],
) {
  prisma.appEvent
    .create({ data: { name, userId: who.userId, tripId: who.tripId ?? null, props: details } })
    .catch((error) => reportError("events", error, `Could not record ${name}`));
}
