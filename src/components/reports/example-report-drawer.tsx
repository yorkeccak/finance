"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, Maximize2 } from "lucide-react";
import { SlideOver } from "@/components/reports/slide-over";

// Holds every full example report plus the markdown renderer; load on open.
const ExampleReportView = dynamic(
  () => import("@/components/reports/example-report-view").then((m) => m.ExampleReportView),
  { loading: () => <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> },
);

/** Right slide-in panel for a seeded example report. */
export function ExampleReportDrawer({
  domainId,
  onClose,
  onRun,
}: {
  domainId: string | null;
  onClose: () => void;
  onRun?: (workflowSlug: string) => void;
}) {
  return (
    <SlideOver
      open={!!domainId}
      onClose={onClose}
      headerRight={
        domainId ? (
          <Link
            href={`/reports/examples/${domainId}`}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <Maximize2 className="h-3.5 w-3.5" /> Open full page
          </Link>
        ) : null
      }
    >
      {domainId && <ExampleReportView domainId={domainId} onRun={onRun} />}
    </SlideOver>
  );
}
