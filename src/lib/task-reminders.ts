import { formatDateShort } from "@/lib/dates";
import { notifyUsers, type NoticeMessage } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import {
  MAX_DAYS_BEFORE,
  daysBetween,
  localDateAndHour,
  pickReminder,
  reminderSchedule,
  taskDueDate,
  type ReminderKind,
} from "@/lib/trip-tasks";

const DAY_MS = 24 * 60 * 60 * 1000;
/** The furthest ahead a reminder can be: the longest due date plus the earliest nudge. */
const LOOKAHEAD_DAYS = MAX_DAYS_BEFORE + 30 + 1;

const MESSAGES: Record<ReminderKind, NoticeMessage> = {
  early: "taskEarly",
  due: "taskDue",
  dayOne: "taskDayOne",
};

/**
 * Sends the to-do reminders that are due. A cron job on the server calls it every 15 minutes through
 * /api/cron/reminders. A to-do can remind several times (early nudges, the due date, the trip's first
 * day); each goes out once, at 9:00 in the person's own time zone, to whoever hasn't done it yet, with
 * a bell notice and a push alert. See `pickReminder` for catch-up after a missed run.
 */
export async function sendDueTaskReminders(now = new Date()) {
  const tasks = await prisma.tripTask.findMany({
    where: {
      daysBefore: { not: null },
      trip: {
        // Time zones run up to 14 hours ahead of UTC, so allow a day either side.
        endDate: { gte: new Date(now.getTime() - DAY_MS) },
        startDate: { lte: new Date(now.getTime() + LOOKAHEAD_DAYS * DAY_MS) },
      },
    },
    include: {
      checks: true,
      trip: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
          members: {
            where: { status: "ACCEPTED", user: { guestTripId: null } },
            select: { user: { select: { id: true, timeZone: true } } },
          },
        },
      },
    },
  });

  let sent = 0;
  for (const task of tasks) {
    const schedule = reminderSchedule({
      startDate: task.trip.startDate,
      endDate: task.trip.endDate,
      daysBefore: task.daysBefore,
      earlyReminders: task.earlyReminders,
      dayOneNudge: task.dayOneNudge,
    });
    const due = taskDueDate(task.trip.startDate, task.daysBefore!, task.trip.endDate);
    const members = task.trip.members.map((member) => member.user);
    const people = task.forEveryone ? members : members.filter((member) => member.id === task.assigneeId);

    // People to remind, grouped by which reminder it is and how many days until the trip for them.
    const groups = new Map<string, { message: NoticeMessage; daysLeft: number; userIds: string[] }>();
    for (const person of people) {
      const check = task.checks.find((entry) => entry.userId === person.id);
      if (check?.doneAt) continue;
      const picked = pickReminder({
        schedule,
        sent: check?.remindersSent ?? [],
        tripEnd: task.trip.endDate,
        createdAt: task.createdAt,
        now,
        timeZone: person.timeZone,
      });
      if (!picked) continue;
      const remindersSent = [...new Set([...(check?.remindersSent ?? []), ...picked.markSent].map((date) => date.getTime()))].map(
        (time) => new Date(time),
      );
      // Claim the reminder first, so overlapping runs never send it twice.
      const claimed = check
        ? await prisma.tripTaskCheck.updateMany({
            where: { id: check.id, doneAt: null, remindersSent: { equals: check.remindersSent } },
            data: { remindersSent },
          })
        : await prisma.tripTaskCheck
            .create({ data: { taskId: task.id, userId: person.id, remindersSent } })
            .then(() => ({ count: 1 }))
            .catch(() => ({ count: 0 }));
      if (claimed.count === 0) continue;
      const today = localDateAndHour(now, person.timeZone).date;
      const daysLeft = Math.max(0, daysBetween(today, task.trip.startDate));
      // One due during the trip says when it's due; "the trip starts today" would be wrong by then.
      const message: NoticeMessage =
        due > task.trip.startDate ? (daysBetween(today, due) === 0 ? "taskToday" : "taskOnTrip") : MESSAGES[picked.reminder.kind];
      const groupKey = `${message}:${daysLeft}`;
      const group = groups.get(groupKey) ?? { message, daysLeft, userIds: [] };
      group.userIds.push(person.id);
      groups.set(groupKey, group);
    }

    for (const { message, daysLeft, userIds } of groups.values()) {
      await notifyUsers(task.trip.id, userIds, {
        kind: "TASK_DUE",
        href: `/trips/${task.trip.id}/todos`,
        message,
        values: (locale) => ({ item: task.title, trip: task.trip.name, count: daysLeft, date: formatDateShort(due, locale) }),
      });
      sent += userIds.length;
    }
  }
  return { sent };
}
