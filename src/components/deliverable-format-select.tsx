"use client";

import Image from "next/image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DeliverableType } from "@/lib/report-client";

export function DeliverableFormatSelect({
  value,
  onChange,
  formats,
}: {
  value: DeliverableType;
  onChange: (type: DeliverableType) => void;
  formats: { type: DeliverableType; label: string; icon: string }[];
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as DeliverableType)}>
      <SelectTrigger
        size="sm"
        aria-label="Deliverable format"
        className="shrink-0 w-[170px] bg-background text-[11px] font-medium"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {formats.map((f) => (
          <SelectItem key={f.type} value={f.type} className="text-[11px]">
            <Image
              src={f.icon}
              alt=""
              width={16}
              height={16}
              unoptimized
              className="h-4 w-4 object-contain"
            />
            {f.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
