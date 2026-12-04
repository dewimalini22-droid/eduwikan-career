"use client";

import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccessBanner, AccessGate } from "@/components/dashboard/access-gate";
import { DocumentLibrary } from "@/components/dashboard/document-library";
import { useMember } from "@/components/dashboard/member-context";
import { EmptyState, Spinner } from "@/components/ui/primitives";
import { PRODUCT_META } from "@/lib/constants";
import { SectionIcon } from "@/lib/sections";
import { createClient } from "@/lib/supabase/client";
import type { ProductSlug } from "@/lib/types";

type ModuleRow = { id: string; slug: string; title: string; summary: string | null; read_minutes: number; category_id: string | null };
type DocRow = { id: string; category_id: string | null };

/**
 * Halaman produk belajar (Excel / Accounting).
 * Tanpa `section`: ringkasan + kartu semua bagian. Dengan `section`: isi satu bagian.
 */
export function ProductHome({ product, section }: { product: ProductSlug; section?: string }) {
  const { user, can, products, sections: allSections } = useMember();
  const owned = can(product);
  const info = products.find((p) => p.slug === product);
  const meta = PRODUCT_META[product];
  const sections = allSections.filter((c) => c.product === product);
  const current = section ? sections.find((c) => c.slug === section) : undefined;
  const [modules, setModules] = useState<ModuleRow[] | null>(null);
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!owned) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("learning_materials").select("id,slug,title,summary,read_minutes,category_id").eq("product", product).order("sort_order"),
      supabase.from("career_documents").select("id,category_id").eq("product", product),
      supabase.from("user_progress").select("item_id").eq("user_id", user.id).eq("completed", true),
    ]).then(([m, d, p]) => {
      setModules((m.data ?? []) as ModuleRow[]);
      setDocs((d.data ?? []) as DocRow[]);
      setDone(new Set((p.data ?? []).map((x) => x.item_id)));
    });
  }, [owned, product, user.id]);

  const base = `/dashboard/${product}`;

  // ---------- satu bagian ----------
  if (section) {
    if (!current) {
      return <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Bagian ini nggak ketemu" description="Mungkin namanya udah diganti admin. Balik ke halaman produk ya." />;
    }
    const list = (modules ?? []).filter((m) => m.category_id === current.id);
    return (
      <div className="animate-fade-up">
        <AccessBanner product={product} />
        <Link href={base} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy">
          <ArrowLeft className="h-4 w-4" /> {info?.name ?? meta.short}
        </Link>
        <div className="mb-8 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy text-brand-yellow">
            <SectionIcon section={current} className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy-dark">{current.name}</h1>
            {current.description && <p className="mt-1 text-sm text-slate-500">{current.description}</p>}
          </div>
        </div>
        {current.kind === "learning" ? (
          <AccessGate product={product}>
            {!modules ? <Spinner /> : <ModuleList list={list} done={done} />}
          </AccessGate>
        ) : (
          <DocumentLibrary product={product} categorySlug={current.slug} embedded />
        )}
      </div>
    );
  }

  // ---------- ringkasan produk ----------
  const allModules = modules ?? [];
  const finished = allModules.filter((m) => done.has(m.slug)).length;
  const pct = allModules.length ? Math.round((finished / allModules.length) * 100) : 0;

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
        {owned && allModules.length > 0 && (
          <div className="relative mt-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/70">
                {finished} dari {allModules.length} modul selesai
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
        <h2 className="text-lg font-extrabold text-navy-dark">Isi {meta.short}</h2>
        <p className="mt-1 text-sm text-slate-500">{owned ? "Pilih bagian yang mau kamu buka." : "Ini semua yang kamu dapet kalau buka produk ini."}</p>
        {sections.length === 0 ? (
          <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Materinya lagi disiapin" description="Tunggu sebentar ya, isinya segera hadir." />
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sections.map((c, i) => {
              const count = c.kind === "learning" ? allModules.filter((m) => m.category_id === c.id).length : docs.filter((d) => d.category_id === c.id).length;
              const unit = c.kind === "learning" ? "modul" : c.slug.includes("video") ? "video" : "file";
              const doneCount = c.kind === "learning" ? allModules.filter((m) => m.category_id === c.id && done.has(m.slug)).length : docs.filter((d) => d.category_id === c.id && done.has(d.id)).length;
              return (
                <Link key={c.id} href={`${base}/${c.slug}`} className="group flex flex-col rounded-2xl border border-navy-100/70 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-navy">
                  <div className="flex items-start justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${owned ? "bg-navy text-brand-yellow" : "bg-light text-slate-400"}`}>
                      <SectionIcon section={c} className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-slate-300">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-4 font-bold text-navy-dark group-hover:text-navy">{c.name}</p>
                  <p className="mt-1 flex-1 text-sm text-slate-500">{c.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                    {owned ? (
                      <span className="text-slate-500">
                        {count} {unit}
                        {count > 0 && doneCount > 0 && <span className="text-emerald-600"> · {doneCount} selesai</span>}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="h-3.5 w-3.5" /> Terkunci
                      </span>
                    )}
                    <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-navy" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function ModuleList({ list, done }: { list: ModuleRow[]; done: Set<string> }) {
  if (list.length === 0) return <EmptyState icon={<BookOpen className="h-6 w-6" />} title="Modulnya lagi disiapin" description="Tunggu sebentar ya, materinya segera hadir." />;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((m, i) => (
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
  );
}
