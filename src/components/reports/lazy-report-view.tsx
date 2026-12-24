'use client';

import { Suspense, type ComponentProps } from 'react';
import { Loader2 } from 'lucide-react';
import { lazyWhenIdle } from '@/lib/lazy-when-idle';

const LazyReportView = lazyWhenIdle(() =>
  import('@/components/reports/report-view').then((mod) => mod.ReportView),
);

/** Report view for places where a report opens later, such as a drawer. */
export function ReportView(props: ComponentProps<typeof LazyReportView>) {
  return (
    <Suspense fallback={<Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}>
      <LazyReportView {...props} />
    </Suspense>
  );
}
