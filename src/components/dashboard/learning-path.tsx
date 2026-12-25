"use client";

import { ArrowRight, Check, ChevronRight, PartyPopper } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button-class";
import { Spinner } from "@/components/ui/primitives";
import { PRODUCT_META, PRODUCT_ORDER, formatRupiah } from "@/lib/constants";
import { LEARNING_PATHS, pathStatus, type PathData } from "@/lib/learning-path";
import { createClient } from "@/lib/supabase/client";
import type { ProductSlug } from "@/lib/types";
import { BuyButton } from "./buy-button";
import { useMember } from "./member-context";

const GOAL_KEY = "eduwikan-tujuan";

function savedGoal(): ProductSlug | undefined {
  try {
    const v = localStorage.getItem(GOAL_KEY);
    return PRODUCT_ORDER.find((p) => p === v);
  } catch {
    return undefined;
  }
}

/** Peta belajar di beranda member: pilih tujuan, lihat progress, lanjut ke langkah berikutnya. */
export function MemberLearningPath() {
  const { user, can, products } = useMember();
  const [goal, setGoal] = useState<ProductSlug>(() => savedGoal() ?? PRODUCT_ORDER.find((p) => can(p)) ?? "excel");
  const [data, setData] = useState<PathData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.from("material_categories").select("id,slug"),
      supabase.from("learning_materials").select("slug,title,category_id").eq("is_published", true).order("sort_order"),
      supabase.from("career_documents").select("id,title,category_id,file_path,external_url").eq("is_published", true).order("sort_order"),
      supabase.from("user_progress").select("item_type,item_id").eq("user_id", user.id).eq("completed", true),
      supabase.from("interview_questions").select("id", { count: "exact", head: true }).eq("is_published", true),
      supabase.from("job_applications").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]).then(([c, m, d, p, q, j]) => {
      if ([c, m, d, p, q, j].some((r) => r.error)) return setFailed(true);
      setData({
        categories: c.data ?? [],
        materials: m.data ?? [],
        documents: d.data ?? [],
        progress: p.data ?? [],
        questionCount: q.count ?? 0,
        jobCount: j.count ?? 0,
      } as PathData);
    });
  }, [user.id]);

  function choose(p: ProductSlug) {
    setGoal(p);
    try {
      localStorage.setItem(GOAL_KEY, p);
    } catch {
      // penyimpanan browser dimatikan: pilihan cuma berlaku di kunjungan ini
    }
  }

  const path = LEARNING_PATHS[goal];
  const owned = can(goal);
  const info = products.find((p) => p.slug === goal);
  const steps = owned && data ? pathStatus(path, data) : null;
  const total = path.steps.length;
  const doneCount = steps?.filter((s) => s.state === "done").length ?? 0;
  const currentIndex = steps?.findIndex((s) => s.state === "open") ?? -1;
  const current = steps?.[currentIndex];

  return (
    <section aria-labelledby="peta-belajar">
      <h2 id="peta-belajar" className="text-lg font-extrabold text-navy-dark">
        Peta Belajar
      </h2>
      <p className="mt-1 text-sm text-slate-500">Pilih tujuanmu, terus ikutin langkahnya satu-satu.</p>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
        {PRODUCT_ORDER.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => choose(p)}
            aria-pressed={p === goal}
            className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-3 text-center text-[13px] font-bold leading-tight transition sm:flex-row sm:gap-2 sm:text-sm ${
              p === goal ? "border-navy bg-navy text-white" : "border-navy-100 bg-white text-slate-600 hover:border-navy hover:text-navy"
            }`}
          >
            <span className="text-lg" aria-hidden="true">
              {PRODUCT_META[p].emoji}
            </span>
            {LEARNING_PATHS[p].goal}
          </button>
        ))}
      </div>

      {owned && !data ? (
        failed ? (
          <p className="mt-4 rounded-2xl border border-navy-100 bg-white p-6 text-sm text-slate-600">Peta belajarnya gagal dimuat. Coba refresh halaman ini ya.</p>
        ) : (
          <Spinner />
        )
      ) : (
        <div className="mt-4 overflow-hidden rounded-3xl border border-navy-100/70 bg-white shadow-soft lg:grid lg:grid-cols-[0.8fr_1.2fr]">
          <div className="bg-navy p-6 text-white sm:p-8">
            <p className="text-sm font-semibold text-brand-yellow">{info?.name ?? PRODUCT_META[goal].short}</p>
            {!steps ? (
              <>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">{total} langkah buat kamu</p>
                <p className="mt-2 text-sm text-white/70">{path.promise}</p>
                {info && info.price > 0 && (
                  <p className="mt-5 text-2xl font-extrabold">
                    {formatRupiah(info.price)} <span className="text-xs font-semibold text-white/60">{info.access_days ? `/ ${info.access_days} hari` : "sekali bayar"}</span>
                  </p>
                )}
                <BuyButton product={info} size="lg" className="mt-4 w-full" label={info?.is_for_sale && info.price > 0 ? "Beli & Mulai Belajar" : undefined} />
              </>
            ) : (
              <>
                <p className="mt-1 text-2xl font-extrabold tracking-tight">
                  {current ? `Langkah ${currentIndex + 1} dari ${total}` : doneCount === total ? "Semua langkah beres!" : "Lanjutannya lagi disiapin"}
                </p>
                <div className="mt-4 flex gap-1.5" role="img" aria-label={`${doneCount} dari ${total} langkah selesai`}>
                  {steps.map((s, i) => (
                    <span key={s.step.title} className={`h-2 flex-1 rounded-full ${s.state === "done" ? "bg-brand-yellow" : i === currentIndex ? "bg-brand-yellow/40" : "bg-white/15"}`} />
                  ))}
                </div>
                <p className="mt-2 text-sm text-white/70">{doneCount} langkah selesai</p>
                {current ? (
                  <>
                    <p className="mt-6 text-xs font-semibold text-white/60">Berikutnya</p>
                    <p className="mt-0.5 font-bold">{current.next.title}</p>
                    <Link href={current.next.href} className={buttonClass("primary", "lg", "mt-4 !h-14 w-full !text-base !font-bold")}>
                      Lanjut Belajar <ArrowRight className="h-5 w-5" />
                    </Link>
                  </>
                ) : doneCount === total ? (
                  <p className="mt-6 flex items-start gap-2.5 text-sm text-white/80">
                    <PartyPopper className="h-5 w-5 shrink-0 text-brand-yellow" /> Keren! Materinya tetap bisa kamu buka lagi kapan aja, atau coba tujuan lain di atas.
                  </p>
                ) : (
                  <p className="mt-6 text-sm text-white/80">Materi langkah berikutnya belum diupload. Nanti otomatis muncul di sini.</p>
                )}
              </>
            )}
          </div>

          <ol className="p-3 sm:p-5">
            {path.steps.map((step, i) => {
              const s = steps?.[i];
              const isCurrent = i === currentIndex;
              const last = i === total - 1;
              return (
                <li key={step.title} className="relative">
                  {!last && <span className={`absolute bottom-[-14px] left-[31px] top-[52px] w-0.5 ${s?.state === "done" ? "bg-emerald-500" : "bg-navy-100"}`} aria-hidden="true" />}
                  <Link href={s && s.state === "open" ? s.next.href : step.href} className={`group relative flex items-start gap-4 rounded-2xl p-3 transition ${isCurrent ? "bg-yellow-50" : "hover:bg-light"}`}>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                        s?.state === "done" ? "bg-emerald-600 text-white" : isCurrent ? "bg-brand-yellow text-navy-dark" : "bg-navy-50 text-navy"
                      }`}
                    >
                      {s?.state === "done" ? <Check className="h-5 w-5" strokeWidth={3} aria-label="Selesai" /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-navy-dark">{step.title}</span>
                      <span className="mt-0.5 block text-sm text-slate-500">{step.desc}</span>
                      {s?.state === "empty" ? (
                        <span className="mt-1 block text-xs font-semibold text-slate-500">Segera hadir</span>
                      ) : s?.state === "open" && s.total > 1 ? (
                        <span className="mt-1 block text-xs font-semibold text-navy">
                          {s.done} dari {s.total} selesai
                        </span>
                      ) : null}
                    </span>
                    <ChevronRight className="mt-2.5 h-4 w-4 shrink-0 text-slate-300 group-hover:text-navy" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
