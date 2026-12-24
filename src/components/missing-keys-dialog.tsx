"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { KeyStatus } from "@/components/missing-keys-content";
import { whenIdle } from "@/lib/when-idle";

const MissingKeysContent = dynamic(() =>
  import("@/components/missing-keys-content").then((mod) => mod.MissingKeysContent),
);

/** Checks the server's API keys once the page is idle; shows a dialog only if some are missing. */
export function MissingKeysDialog() {
  const [status, setStatus] = useState<KeyStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    whenIdle(async () => {
      if (cancelled) return;
      try {
        const res = await fetch("/api/env-status", { cache: "no-store" });
        if (!res.ok) return;
        const data: KeyStatus = await res.json();
        if (!cancelled) setStatus(data);
      } catch {
        // ignore
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!status) return null;

  const missing =
    !status.valyuKeyPresent ||
    !status.daytonaKeyPresent ||
    (!status.openaiKeyPresent && !status.aiGatewayKeyPresent);

  return missing ? <MissingKeysContent status={status} /> : null;
}
