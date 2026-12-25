"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PRODUCT_META, PRODUCT_ORDER, formatRupiah } from "@/lib/constants";
import { LEARNING_PATHS } from "@/lib/learning-path";
import type { Product, ProductSlug } from "@/lib/types";

/** Pilihan tujuan + langkah belajarnya di beranda depan. Semua langkah ikut dirender biar kebaca mesin pencari. */
export function LearningPathTabs({ products }: { products: Product[] }) {
  const [goal, setGoal] = useState<ProductSlug>("excel");
  return (
    <>
      <div className="mt-10 grid gap-2.5 sm:grid-cols-3">
        {PRODUCT_ORDER.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setGoal(p)}
            aria-pressed={p === goal}
            aria-controls={`peta-${p}`}
            className={`flex items-center gap-3 rounded-2xl px-5 py-4 text-left text-lg font-extrabold tracking-tight transition ${p === goal ? "bg-navy text-white" : "bg-white text-navy-dark ring-1 ring-navy-100 hover:ring-navy"}`}
          >
            <span className="text-2xl" aria-hidden="true">
              {PRODUCT_META[p].emoji}
            </span>
            {LEARNING_PATHS[p].goal}
          </button>
        ))}
      </div>

      {PRODUCT_ORDER.map((slug) => {
        const path = LEARNING_PATHS[slug];
        const price = products.find((p) => p.slug === slug)?.price ?? 0;
        return (
          <div key={slug} id={`peta-${slug}`} hidden={slug !== goal} className="mt-5 rounded-[2rem] bg-white p-6 ring-1 ring-navy-100 sm:p-9">
            <p className="text-lg font-semibold text-slate-600">{path.promise}</p>
            <ol className="mt-7 grid gap-x-10 lg:grid-cols-2">
              {path.steps.map((s, i) => (
                <li key={s.title} className="flex gap-4 border-t border-navy-100/70 py-5">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${i === 0 ? "bg-brand-yellow text-navy-dark" : "bg-navy text-brand-yellow"}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-extrabold text-navy-dark">{s.title}</h3>
                    <p className="mt-0.5 text-slate-500">{s.desc}</p>
                  </div>
                  <s.icon className="mt-1 h-5 w-5 shrink-0 text-navy/40" aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-col gap-4 border-t border-navy-100/70 pt-7 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-slate-600">Udah bisa dasarnya? Boleh langsung loncat ke langkah mana aja.</p>
              <Link href="/dashboard/produk" className="inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-brand-yellow px-7 text-base font-bold text-navy-dark transition hover:bg-brand-yellow-dark">
                <ShoppingBag className="h-5 w-5" /> Beli {PRODUCT_META[slug].short}
                {price > 0 && ` ${formatRupiah(price)}`}
              </Link>
            </div>
          </div>
        );
      })}
    </>
  );
}
