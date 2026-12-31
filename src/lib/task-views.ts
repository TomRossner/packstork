import type { Locale } from "@/i18n/config";
import { dateKey, formatDateShort } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { daysBetween, localDateAndHour, MAX_DAYS_DURING, taskDueDate, taskStatus, type TaskStatus } from "@/lib/trip-tasks";

export type TaskView = {
  id: string;
  title: string;
  note: string | null;
  forEveryone: boolean;
  /** The assignee if they are still on the trip; null for everyone or when nobody is assigned. */
  assigneeId: string | null;
  assigneeName: string | null;
  daysBefore: number | null;
  earlyReminders: number[];
  dayOneNudge: boolean;
  /** Reminders besides the due date: early nudges and the day-one nudge. */
  extraReminders: number;
  /** The due day, formatted for the reader, or null with no reminder. */
  dueLabel: string | null;
  dueTime: number | null;
  status: TaskStatus;
  /** Whether it is done for the reader: their own copy, or the assignee's for a one-person to-do. */
  done: boolean;
  canTick: boolean;
  doneCount: number;
  total: number;
};

/** A day of the trip a to-do can be due on, after the first. */
export type TripDay = { daysBefore: number; day: number; date: string };

export type TaskMember = { id: string; name: string };

/** The trip's to-dos as one traveler sees them, open ones first by due date, then the done ones. */
export async function loadTaskViews(tripId: string, userId: string, locale: Locale) {
  const [tasks, members, me] = await Promise.all([
    prisma.tripTask.findMany({
      where: { tripId },
      include: { checks: { select: { userId: true, doneAt: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.tripMember.findMany({
      // To-dos are ticked by the person themselves, so only travelers with an account count.
      where: { tripId, status: "ACCEPTED", user: { guestTripId: null } },
      orderBy: { role: "asc" },
      select: { user: { select: { id: true, name: true } } },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
  ]);
  const trip = await prisma.trip.findUniqueOrThrow({ where: { id: tripId }, select: { startDate: true, endDate: true } });
  const todayKey = localDateAndHour(new Date(), me?.timeZone).date;
  const memberIds = new Set(members.map((member) => member.user.id));
  const names = new Map(members.map((member) => [member.user.id, member.user.name]));

  const views: TaskView[] = tasks.map((task) => {
    const doneBy = new Set(task.checks.filter((check) => check.doneAt).map((check) => check.userId));
    const assigneeId = !task.forEveryone && task.assigneeId && memberIds.has(task.assigneeId) ? task.assigneeId : null;
    const due = task.daysBefore == null ? null : taskDueDate(trip.startDate, task.daysBefore, trip.endDate);
    const done = task.forEveryone ? doneBy.has(userId) : assigneeId ? doneBy.has(assigneeId) : false;
    const doneCount = task.forEveryone
      ? members.filter((member) => doneBy.has(member.user.id)).length
      : done
        ? 1
        : 0;
    return {
      id: task.id,
      title: task.title,
      note: task.note,
      forEveryone: task.forEveryone,
      assigneeId,
      assigneeName: assigneeId ? (names.get(assigneeId) ?? null) : null,
      daysBefore: task.daysBefore,
      earlyReminders: task.earlyReminders,
      dayOneNudge: task.dayOneNudge,
      extraReminders:
        task.daysBefore == null ? 0 : task.earlyReminders.length + (task.dayOneNudge && task.daysBefore > 0 ? 1 : 0),
      dueLabel: due ? formatDateShort(due, locale) : null,
      dueTime: due ? due.getTime() : null,
      status: taskStatus(due, done, todayKey),
      done,
      canTick: task.forEveryone || assigneeId === userId,
      doneCount,
      total: task.forEveryone ? members.length : 1,
    };
  });

  const order = (view: TaskView) => (view.dueTime ?? Number.MAX_SAFE_INTEGER);
  views.sort((a, b) => Number(a.done) - Number(b.done) || order(a) - order(b));
  // Day 2 on: the first day is one of the choices before the trip.
  const tripDays = Array.from({ length: Math.min(MAX_DAYS_DURING, daysBetween(dateKey(trip.startDate), trip.endDate)) }, (_, index) => ({
    daysBefore: -(index + 1),
    day: index + 2,
    date: formatDateShort(taskDueDate(trip.startDate, -(index + 1)), locale),
  }));
  return { tripDays, tasks: views, members: members.map((member) => ({ id: member.user.id, name: member.user.name })) };
}
