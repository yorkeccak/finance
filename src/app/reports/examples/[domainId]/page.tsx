import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExampleReportView } from "@/components/reports/example-report-view";
import { ReportsSidebar } from "@/components/reports/reports-sidebar";
import { FINANCE_VERTICALS } from "@/lib/domains";
import { loadExample } from "@/lib/example-reports/registry";

export function generateStaticParams() {
  return FINANCE_VERTICALS.map((domainId) => ({ domainId }));
}

export default async function ExampleReportPage({
  params,
}: {
  params: Promise<{ domainId: string }>;
}) {
  const { domainId } = await params;
  const example = await loadExample(domainId);

  return (
    <div className="min-h-screen bg-background flex overflow-x-hidden">
      <ReportsSidebar />

      <div className="flex-1 min-w-0 flex flex-col pt-14 md:pt-0">
        <div className="max-w-3xl w-full mx-auto px-4 md:px-8 py-8">
          <Link
            href="/reports"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to reports
          </Link>

          <ExampleReportView example={example} />
        </div>
      </div>
    </div>
  );
}
