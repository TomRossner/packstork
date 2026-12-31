/*
 * Which notices someone gets, and when their phone hears about them. No database here, so it is unit-tested
 * (notice-prefs.test.ts).
 */
import { localDateAndHour } from "./trip-tasks.ts";

/** The groups people can turn off on their profile. */
export const NOTICE_GROUPS = ["plans", "money", "votes", "people", "reminders"] as const;
export type NoticeGroup = (typeof NOTICE_GROUPS)[number];

export const isNoticeGroup = (value: string): value is NoticeGroup => (NOTICE_GROUPS as readonly string[]).includes(value);

const KIND_GROUPS: Record<string, NoticeGroup> = {
  SCHEDULE: "plans",
  STAY: "plans",
  FLIGHT: "plans",
  TRANSPORT: "plans",
  ASSISTANT: "plans",
  DOCUMENT: "plans",
  INSURANCE: "plans",
  EXPENSE: "money",
  POLL: "votes",
  COMMENT: "votes",
  PLAN_VOTE: "votes",
  JOIN: "people",
  LEFT: "people",
  TASK: "reminders",
  TASK_DUE: "reminders",
  CHECK_IN: "reminders",
  PASSPORT: "reminders",
  PACKING: "reminders",
};

/** Meant for this one person, whatever group its kind is in. */
const PERSONAL: Record<string, NoticeGroup | null> = {
  flightChanged: "reminders",
  payReminder: "reminders",
  guestLinked: null,
};

/** The group a notice belongs to, or null for one that always comes, like an invitation. */
export function noticeGroup(kind: string, message: string): NoticeGroup | null {
  return message in PERSONAL ? PERSONAL[message] : (KIND_GROUPS[kind] ?? null);
}

export type NoticePrefs = { mutedNotices: string[]; dailySummary: boolean; tripMuted: boolean };

/**
 * What happens to a notice for one person: nothing ("skip"), in the bell with an alert ("now"), or in the bell
 * and the evening summary ("later"). A muted trip still sends reminders, and reminders never wait.
 */
export function noticeDelivery(group: NoticeGroup | null, prefs: NoticePrefs): "skip" | "now" | "later" {
  if (group === null) return "now";
  if (prefs.mutedNotices.includes(group)) return "skip";
  if (group === "reminders") return "now";
  if (prefs.tripMuted) return "skip";
  return prefs.dailySummary ? "later" : "now";
}

/** The evening summary goes out from this hour where the person is, and not after the second one. */
export const SUMMARY_HOURS = [18, 22] as const;

export function summaryDue(now: Date, timeZone: string | null, lastSent: Date | null) {
  const local = localDateAndHour(now, timeZone);
  if (local.hour < SUMMARY_HOURS[0] || local.hour >= SUMMARY_HOURS[1]) return false;
  return !lastSent || localDateAndHour(lastSent, timeZone).date !== local.date;
}
