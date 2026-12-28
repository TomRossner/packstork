"use client";

import Link from "next/link";
import { Pax } from "@/components/pax";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import type { PaxTopic } from "@/lib/pax-topics";

/** From an empty section to Ask Pax, with a first question for that section already written. */
export function AskPaxLink({ tripId, topic }: { tripId: string; topic: PaxTopic }) {
  const t = useT("pax");
  return (
    <Button nativeButton={false} variant="outline" render={<Link href={`/trips/${tripId}/assistant?ask=${topic}`} />}>
      <Pax face className="size-6" />
      {t("empty.button")}
    </Button>
  );
}
