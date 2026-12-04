"use client";

import { ArrowRight, CheckCircle2, Lock } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button-class";
import { PRODUCT_META, PRODUCT_ORDER, formatRupiah } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { BuyButton } from "./buy-button";
import { useMember } from "./member-context";

export function ProductCards() {
  const { products, can, accessRows, role } = useMember();
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {PRODUCT_ORDER.map((slug) => {
        const info = products.find((p) => p.slug === slug);
        const meta = PRODUCT_META[slug];
        const owned = can(slug);
        const row = accessRows.find((r) => r.product === slug);
        return (
          <article key={slug} className={`relative flex flex-col overflow-hidden rounded-3xl border p-6 shadow-soft ${owned ? "border-navy bg-white" : "border-navy-100/70 bg-white/70"}`}>
            <div className={`absolute inset-x-0 top-0 h-1.5 ${meta.accent}`} />
            <div className="flex items-start justify-between">
              <span className="text-3xl">{meta.emoji}</span>
              {owned ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {role === "admin" && !row ? "Akses admin" : "Udah kamu punya"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-light px-2.5 py-1 text-xs font-bold text-slate-500">
                  <Lock className="h-3.5 w-3.5" /> Kekunci
                </span>
              )}
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-navy-dark">{info?.name ?? meta.short}</h3>
            <p className="mt-1 text-sm text-slate-500">{info?.tagline}</p>
            <ul className="mt-4 flex-1 space-y-1.5 text-sm text-slate-600">
              {meta.points.map((p) => (
                <li key={p} className="flex gap-2">
                  <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${owned ? "text-emerald-600" : "text-slate-300"}`} /> {p}
                </li>
              ))}
            </ul>
            {owned ? (
              <>
                {row?.expires_at && <p className="mt-4 text-xs text-slate-500">Aktif sampai {formatDate(row.expires_at)}</p>}
                <Link href={meta.href} className={buttonClass("navy", "md", "mt-5 w-full")}>
                  Buka {meta.short} <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <>
                {info?.is_for_sale && info.price > 0 && (
                  <p className="mt-4 text-2xl font-extrabold text-navy-dark">
                    {formatRupiah(info.price)}
                    <span className="ml-1 text-xs font-semibold text-slate-400">{info.access_days ? `/ ${info.access_days} hari` : "sekali bayar"}</span>
                  </p>
                )}
                <BuyButton product={info} className="mt-5 w-full" label={info?.is_for_sale && info.price > 0 ? "Beli Sekarang" : undefined} />
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}
