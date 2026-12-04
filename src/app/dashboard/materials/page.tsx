"use client";

import { BookOpen, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccessBanner, AccessGate } from "@/components/dashboard/access-gate";
import { useMember } from "@/components/dashboard/member-context";
import { EmptyState, PageHeader, Spinner } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import type { LearningMaterial } from "@/lib/types";

export default function MaterialsPage() {
  const { user, hasAccess } = useMember();
  const [items, setItems] = useState<LearningMaterial[] | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!hasAccess) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("learning_materials").select("id,slug,title,summary,read_minutes,sort_order,category_id,is_published,content,product").eq("product", "career").order("sort_order"),
      supabase.from("user_progress").select("item_id").eq("user_id", user.id).eq("item_type", "material").eq("completed", true),
    ]).then(([m, p]) => {
      setItems((m.data ?? []) as LearningMaterial[]);
      setDone(new Set((p.data ?? []).map((x) => x.item_id)));
    });
  }, [hasAccess, user.id]);

  return (
    <div className="animate-fade-up">
      <AccessBanner />
      <PageHeader title="Materi & Panduan" description="Panduan praktis seputar CV, portfolio, interview, sampai hari pertama kerja." />
      <AccessGate>
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Belum ada materi" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((m, i) => (
              <Link key={m.id} href={`/dashboard/materials/${m.slug}`} className="group flex gap-4 rounded-2xl border border-navy-100/70 bg-white p-5 shadow-soft transition hover:border-navy">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-sm font-extrabold text-brand-yellow">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-navy-dark group-hover:text-navy">{m.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{m.summary}</p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {m.read_minutes} menit
                    </span>
                    {done.has(m.slug) && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </AccessGate>
    </div>
  );
}
