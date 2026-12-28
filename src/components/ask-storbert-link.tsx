"use client";

import Link from "next/link";
import { Storbert } from "@/components/storbert";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import type { StorbertTopic } from "@/lib/storbert-topics";

/** From an empty section to Ask Storbert, with a first question for that section already written. */
export function AskStorbertLink({ tripId, topic }: { tripId: string; topic: StorbertTopic }) {
  const t = useT("storbert");
  return (
    <Button nativeButton={false} variant="outline" render={<Link href={`/trips/${tripId}/assistant?ask=${topic}`} />}>
      <Storbert face className="size-6" />
      {t("empty.button")}
    </Button>
  );
}
