"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Maximize2 } from "lucide-react";
import { ErrorNote } from "@/components/reports/error-note";
import { SlideOver } from "@/components/reports/slide-over";
import { loadExample } from "@/lib/example-reports/registry";

const Spinner = () => <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;

const loadView = () =>
  import("@/components/reports/example-report-view").then((m) => m.ExampleReportView);
// The markdown renderer is heavy; load it on open.
const ExampleReportView = dynamic(loadView, { loading: Spinner });

/** Fetches one example report (its own chunk) and renders it. */
function ExampleReport({
  domainId,
  onRun,
}: {
  domainId: string;
  onRun?: (workflowSlug: string) => void;
}) {
  const { data, error } = useQuery({
    queryKey: ["example-report", domainId],
    queryFn: () => {
      void loadView().catch(() => {}); // fetch the renderer alongside the report
      return loadExample(domainId);
    },
    staleTime: Infinity,
  });
  if (error) return <ErrorNote message="Couldn't load this example. Please try again." />;
  if (data === undefined) return <Spinner />;
  return <ExampleReportView example={data} onRun={onRun} />;
}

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
      {domainId && <ExampleReport key={domainId} domainId={domainId} onRun={onRun} />}
    </SlideOver>
  );
}
