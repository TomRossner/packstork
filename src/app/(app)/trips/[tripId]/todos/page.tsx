import { TodoBoard } from "@/components/todo-list";
import { SectionStorbert } from "@/components/section-storbert";
import { plannerConfigured } from "@/lib/planner-agent";
import { getLocale } from "@/i18n/server";
import { loadTaskViews } from "@/lib/task-views";
import { requireTrip } from "@/lib/trip-access";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("todos");

export default async function TodosPage({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  const { user } = await requireTrip(tripId);
  const locale = await getLocale();
  const { tasks, members, tripDays } = await loadTaskViews(tripId, user.id, locale);
  return (
    <TodoBoard
      tripId={tripId}
      userId={user.id}
      tasks={tasks}
      members={members}
      tripDays={tripDays}
      storbert={plannerConfigured() ? <SectionStorbert tripId={tripId} section="todos" /> : null}
    />
  );
}
