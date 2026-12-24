"use client";

import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";

/** The app sidebar with navigation wired for pages outside the home screen. */
export function ReportsSidebar() {
  const router = useRouter();
  return (
    <Sidebar
      currentSessionId={undefined}
      onSessionSelect={(id: string) => router.push(`/?chatId=${id}`)}
      onNewChat={() => router.push("/")}
      hasMessages={false}
    />
  );
}
