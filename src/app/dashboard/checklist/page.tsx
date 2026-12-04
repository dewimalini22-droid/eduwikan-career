"use client";

import { useState } from "react";
import { AccessBanner } from "@/components/dashboard/access-gate";
import { ChecklistGroups } from "@/components/dashboard/checklist-groups";
import { PageHeader } from "@/components/ui/primitives";
import { CHECKLIST_TOTAL } from "@/lib/constants";

export default function ChecklistPage() {
  const [count, setCount] = useState(0);
  const pct = Math.round((count / CHECKLIST_TOTAL) * 100);
  return (
    <div className="animate-fade-up">
      <AccessBanner />
      <PageHeader title="Career Checklist" description="Centang setiap langkah persiapan. Progress tersimpan otomatis di akunmu." />
      <div className="mb-6 rounded-2xl bg-navy p-5 text-white">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">Career Preparation Checklist</span>
          <span className="font-bold text-brand-yellow">
            {count}/{CHECKLIST_TOTAL} · {pct}%
          </span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-white/15">
          <div className="h-2 rounded-full bg-brand-yellow transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <ChecklistGroups onChange={(s) => setCount(s.size)} />
    </div>
  );
}
