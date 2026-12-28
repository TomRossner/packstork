"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LostPage } from "@/components/lost-page";
import { ReportProblemDialog } from "@/components/report-problem";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { seasonToday } from "@/lib/season";
import { sendError } from "@/lib/send-error";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT("common");
  const tr = useT("report");
  const [reporting, setReporting] = useState(false);
  useEffect(() => {
    // An error with a digest happened on the server, which has counted it already (src/instrumentation.ts).
    if (!error.digest) sendError(error);
  }, [error]);
  return (
    <LostPage
      season={seasonToday()}
      heading={t("error.heading")}
      body={t("error.body")}
      actions={
        <>
          <Button type="button" size="lg" onClick={() => reset()}>
            {t("tryAgain")}
          </Button>
          <Button nativeButton={false} size="lg" variant="outline" render={<Link href="/" />}>
            {t("goHome")}
          </Button>
          <Button type="button" size="lg" variant="ghost" onClick={() => setReporting(true)}>
            {tr("title")}
          </Button>
          <ReportProblemDialog open={reporting} onOpenChange={setReporting} digest={error.digest} />
        </>
      }
    />
  );
}
