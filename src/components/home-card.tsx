import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IconTile } from "@/components/icon-tile";
import { cn } from "@/lib/utils";

/** A dashboard card: an icon, a title, an optional "see all" link, then its content. */
export function HomeCard({
  icon,
  tone,
  title,
  href,
  linkLabel,
  className,
  children,
}: {
  icon: React.ReactNode;
  tone: string;
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-foreground/[0.05]", className)}>
      {/* The link moves to its own line when a long title leaves it no room. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex max-w-full min-w-0 flex-auto items-center gap-3">
          <IconTile tone={tone} size="sm">
            {icon}
          </IconTile>
          <h2 className="min-w-0 font-heading text-base font-semibold tracking-tight">{title}</h2>
        </div>
        {href && linkLabel ? (
          <Link
            href={href}
            className="group/link inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {linkLabel}
            <ArrowRight className="size-3.5 transition-transform group-hover/link:translate-x-0.5 rtl:rotate-180 rtl:group-hover/link:-translate-x-0.5" />
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
