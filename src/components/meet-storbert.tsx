import { MessageCircleQuestion, Route, SearchCheck } from "lucide-react";
import { Storbert } from "@/components/storbert";
import { getT } from "@/i18n/server";

const skills = [
  { icon: Route, id: "plan" },
  { icon: SearchCheck, id: "spot" },
  { icon: MessageCircleQuestion, id: "ask" },
] as const;

/** Who Storbert is and what he does, for the landing page and How it works. */
export async function MeetStorbert({ action }: { action?: React.ReactNode }) {
  const t = await getT("storbert");
  return (
    <section
      aria-labelledby="meet-storbert"
      className="grid overflow-hidden rounded-[2rem] bg-card shadow-soft ring-1 ring-foreground/[0.05] md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      {/* The logo's sky, in light and dark alike: his navy feathers need it. */}
      <div className="relative grid place-items-end justify-items-center overflow-hidden bg-[#c4e2f6] px-6 pt-6">
        <span className="absolute -start-8 bottom-10 h-10 w-32 rounded-full bg-white/70" aria-hidden />
        <span className="absolute -end-6 top-10 h-8 w-24 rounded-full bg-white/70" aria-hidden />
        <Storbert className="relative h-52 w-auto md:h-72" />
      </div>
      <div className="grid content-center gap-5 p-6 sm:p-8">
        <div className="grid gap-2">
          <h2 id="meet-storbert" className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("meet.title")}
          </h2>
          <p className="text-pretty text-muted-foreground sm:text-lg">{t("meet.body")}</p>
        </div>
        <ul className="grid gap-4">
          {skills.map(({ icon: Icon, id }) => (
            <li key={id} className="flex gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="grid gap-0.5">
                <h3 className="font-medium">{t(`meet.${id}Title`)}</h3>
                <p className="text-sm text-pretty text-muted-foreground">{t(`meet.${id}Body`)}</p>
              </div>
            </li>
          ))}
        </ul>
        {action ? <div>{action}</div> : null}
        <p className="text-xs text-muted-foreground">{t("meet.honest")}</p>
      </div>
    </section>
  );
}
