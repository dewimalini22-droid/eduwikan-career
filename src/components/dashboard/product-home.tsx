"use client";

import { BookOpen, CheckCircle2, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccessBanner } from "@/components/dashboard/access-gate";
import { DocumentLibrary } from "@/components/dashboard/document-library";
import { useMember } from "@/components/dashboard/member-context";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { PRODUCT_META } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { ProductSlug } from "@/lib/types";

type ModuleRow = { id: string; slug: string; title: string; summary: string | null; read_minutes: number };

/** Halaman utama produk belajar (Excel / Accounting): modul + file template. */
export function ProductHome({ product }: { product: ProductSlug }) {
  const { user, can, products } = useMember();
  const owned = can(product);
  const info = products.find((p) => p.slug === product);
  const meta = PRODUCT_META[product];
  const [modules, setModules] = useState<ModuleRow[] | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    const supabase = createClient();
    if (!owned) return;
    Promise.all([
      supabase.from("learning_materials").select("id,slug,title,summary,read_minutes").eq("product", product).order("sort_order"),
      supabase.from("user_progress").select("item_id").eq("user_id", user.id).eq("item_type", "material").eq("completed", true),
    ]).then(([m, p]) => {
      setModules((m.data ?? []) as ModuleRow[]);
      setDone(new Set((p.data ?? []).map((x) => x.item_id)));
    });
  }, [owned, product, user.id]);

  const finished = modules?.filter((m) => done.has(m.slug)).length ?? 0;
  const pct = modules && modules.length ? Math.round((finished / modules.length) * 100) : 0;

  return (
    <div className="animate-fade-up">
      <AccessBanner product={product} />

      <div className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-yellow/15 blur-2xl" />
        <p className="relative text-sm font-semibold text-brand-yellow">
          {meta.emoji} Eduwikan {meta.short}
        </p>
        <h1 className="relative mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{info?.name ?? meta.short}</h1>
        <p className="relative mt-2 max-w-xl text-sm text-white/70">{info?.description}</p>
        {owned && modules && modules.length > 0 && (
          <div className="relative mt-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/70">
                {finished} dari {modules.length} modul selesai
              </span>
              <span className="font-extrabold text-brand-yellow">{pct}%</span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-white/15">
              <div className="h-2.5 rounded-full bg-brand-yellow transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold text-navy-dark">Modul Belajar</h2>
        {!owned ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {meta.points.map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl border border-navy-100/70 bg-white p-4 text-sm font-semibold text-slate-500">
                <Lock className="h-4 w-4 shrink-0 text-slate-400" /> {t}
              </li>
            ))}
          </ul>
        ) : !modules ? (
          <Spinner />
        ) : modules.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Modulnya lagi disiapin" description="Tunggu sebentar ya, materinya segera hadir." />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {modules.map((m, i) => (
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
      </section>

      {owned && (
        <section className="mt-10">
          <h2 className="mb-4 text-lg font-extrabold text-navy-dark">File & Template</h2>
          <DocumentLibrary product={product} embedded />
        </section>
      )}
    </div>
  );
}
