/**
 * Seeded example reports — one flagship per domain. These are real, cached
 * Valyu workflow runs captured to static JSON (see scripts/gen-seeds.mjs) and
 * loaded on demand. They're the trust layer: users see output quality
 * before spending a credit.
 */

export interface ExampleReport {
  domainId: string;
  workflow_slug: string;
  title: string;
  subject: string;
  mode: string;
  estimated_time: string | null;
  output: string;
  sources_count: number;
  pdf_url?: string | null;
  task_id: string | null;
}

// One chunk per report, so opening one never loads the others.
const LOADERS: Record<string, () => Promise<{ default: unknown }>> = {
  "investment-banking": () => import("./investment-banking.json"),
  "private-equity": () => import("./private-equity.json"),
  "hedge-funds": () => import("./hedge-funds.json"),
  "sales-intelligence": () => import("./sales-intelligence.json"),
};

/** The example for a domain, or null. "Ready" = has captured output. */
export async function loadExample(domainId: string): Promise<ExampleReport | null> {
  if (!Object.hasOwn(LOADERS, domainId)) return null;
  return (await LOADERS[domainId]()).default as ExampleReport;
}

export function isExampleReady(e: ExampleReport | null): e is ExampleReport {
  return !!e && typeof e.output === "string" && e.output.length > 0;
}
