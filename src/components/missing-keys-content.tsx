"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface KeyStatus {
  valyuKeyPresent: boolean;
  daytonaKeyPresent: boolean;
  openaiKeyPresent: boolean;
  aiGatewayKeyPresent: boolean;
}

export function MissingKeysContent({ status }: { status: KeyStatus }) {
  const [open, setOpen] = useState(true);

  const missingValyu = !status.valyuKeyPresent;
  const missingDaytona = !status.daytonaKeyPresent;
  const missingOpenAI = !status.openaiKeyPresent && !status.aiGatewayKeyPresent;

  const isSelfHostedMode = process.env.NEXT_PUBLIC_APP_MODE === 'self-hosted';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Setup Required</DialogTitle>
          <DialogDescription>
            {isSelfHostedMode
              ? "Configure API keys for full functionality."
              : "This app requires API keys for full functionality. Some features are disabled until keys are added."
            }
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          {missingValyu && (
            <div className="rounded-md border p-3">
              <div className="font-medium">Missing VALYU_API_KEY</div>
              <div className="text-muted-foreground">
                Add VALYU_API_KEY to your environment to enable financial and
                web search.
              </div>
            </div>
          )}
          {missingDaytona && (
            <div className="rounded-md border p-3">
              <div className="font-medium">Missing DAYTONA_API_KEY</div>
              <div className="text-muted-foreground">
                Add DAYTONA_API_KEY to run Python code in the secure sandbox.
              </div>
            </div>
          )}
          {missingOpenAI && (
            <div className="rounded-md border p-3">
              <div className="font-medium">
                Missing OPENAI_API_KEY or AI_GATEWAY_API_KEY
              </div>
              <div className="text-muted-foreground">
                Add OPENAI_API_KEY or AI_GATEWAY_API_KEY to enable ChatGPT
                access.
              </div>
            </div>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Dismiss
          </Button>
          <a
            href="https://platform.valyu.ai"
            target="_blank"
            rel="noreferrer"
          >
            <Button>Get Valyu Key</Button>
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
