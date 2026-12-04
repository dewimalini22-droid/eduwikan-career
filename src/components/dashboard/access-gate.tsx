"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/primitives";
import { CONTACT } from "@/lib/constants";
import { useMember } from "./member-context";

export function AccessBanner() {
  const { hasAccess, membership } = useMember();
  if (hasAccess) return null;
  const expired = membership?.status === "expired" || (membership?.expires_at && new Date(membership.expires_at) < new Date());
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand-yellow/60 bg-yellow-50 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-yellow text-navy-dark">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold text-navy-dark">{expired ? "Masa akses kamu sudah berakhir" : "Akses produk belum aktif"}</p>
          <p className="mt-0.5 text-sm text-slate-600">
            Akun kamu sudah terdaftar. Materi, template, dan tools akan terbuka setelah admin Eduwikan mengaktifkan akses produk untuk email ini.
          </p>
        </div>
      </div>
      <a href={`mailto:${CONTACT.email}?subject=Aktivasi%20Akses%20Eduwikan%20Career`} className={buttonClass("navy", "md", "shrink-0")}>
        Hubungi Admin
      </a>
    </div>
  );
}

export function AccessGate({ children }: { children: ReactNode }) {
  const { hasAccess } = useMember();
  if (hasAccess) return <>{children}</>;
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-navy-100 bg-white px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-brand-yellow">
        <Lock className="h-6 w-6" />
      </span>
      <p className="mt-5 text-lg font-bold text-navy-dark">Konten ini khusus member aktif</p>
      <p className="mt-2 max-w-md text-sm text-slate-500">Setelah akses produk kamu diaktifkan oleh admin, halaman ini akan langsung terbuka.</p>
      <Link href="/dashboard/account" className={buttonClass("outline", "md", "mt-6")}>
        Lihat Status Akses
      </Link>
    </div>
  );
}
