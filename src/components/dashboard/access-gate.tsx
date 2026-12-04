"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button-class";
import { PRODUCT_META } from "@/lib/constants";
import type { ProductSlug } from "@/lib/types";
import { BuyButton } from "./buy-button";
import { isAccessActive, useMember } from "./member-context";

export function AccessBanner({ product = "career" }: { product?: ProductSlug }) {
  const { can, products, accessRows } = useMember();
  if (can(product)) return null;
  const info = products.find((p) => p.slug === product);
  const row = accessRows.find((r) => r.product === product);
  const expired = !!row && !isAccessActive(row);
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand-yellow/60 bg-yellow-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow text-navy-dark">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold text-navy-dark">
            {expired ? `Akses ${PRODUCT_META[product].short} kamu udah habis` : `${info?.name ?? PRODUCT_META[product].short} masih kekunci`}
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            {expired ? "Perpanjang biar bisa lanjut belajar lagi." : "Beli sekali, semua isinya langsung kebuka di akun ini."}
          </p>
        </div>
      </div>
      <BuyButton product={info} variant="navy" className="shrink-0" />
    </div>
  );
}

export function AccessGate({ product = "career", children }: { product?: ProductSlug; children: ReactNode }) {
  const { can, products } = useMember();
  if (can(product)) return <>{children}</>;
  const info = products.find((p) => p.slug === product);
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-100 bg-white px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-brand-yellow">
        <Lock className="h-6 w-6" />
      </span>
      <p className="mt-5 text-lg font-bold text-navy-dark">Bagian ini buat pemilik {info?.name ?? PRODUCT_META[product].short}</p>
      <p className="mt-2 max-w-md text-sm text-slate-500">Begitu pembayaranmu masuk, halaman ini otomatis kebuka. Nggak perlu nunggu admin.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <BuyButton product={info} />
        <Link href="/dashboard/produk" className={buttonClass("outline", "md")}>
          Lihat Semua Produk
        </Link>
      </div>
    </div>
  );
}
