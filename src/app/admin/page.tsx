"use client";

import { Activity, BookOpen, FileText, MessageSquareText, Receipt, UserCheck, UserX, Users, Wallet, Zap } from "lucide-react";
import { PRODUCT_META, PRODUCT_ORDER, formatRupiah } from "@/lib/constants";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ADMIN_ACTION_LABEL, useUserNames } from "@/components/admin/use-user-names";
import { Card, PageHeader, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import type { ActivityLog, Profile } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/utils";

type Stats = Record<"total_users" | "active_members" | "active_7d" | "inactive_accounts" | "total_documents" | "total_materials" | "total_questions" | "paid_orders" | "revenue", number> & {
  per_product?: Record<string, number>;
};

export default function AdminOverview() {
  const toast = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [latest, setLatest] = useState<Profile[]>([]);
  const names = useUserNames(logs.map((l) => l.user_id));

  useEffect(() => {
    const supabase = createClient();
    Promise.all([
      supabase.rpc("admin_stats"),
      supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(8),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(6),
    ]).then(([s, l, p]) => {
      if (s.error) toast.error("Gagal memuat statistik: " + s.error.message);
      setStats(s.data as Stats);
      setLogs((l.data ?? []) as ActivityLog[]);
      setLatest((p.data ?? []) as Profile[]);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!stats) return <Spinner />;

  const cards = [
    { label: "Total Pengguna", value: stats.total_users, icon: Users },
    { label: "Punya Minimal 1 Produk", value: stats.active_members, icon: UserCheck },
    { label: "Pembayaran Lunas", value: stats.paid_orders ?? 0, icon: Receipt },
    { label: "Total Pemasukan", value: formatRupiah(stats.revenue ?? 0), icon: Wallet },
    ...PRODUCT_ORDER.map((p) => ({ label: `Pemilik ${PRODUCT_META[p].short}`, value: stats.per_product?.[p] ?? 0, icon: UserCheck })),
    { label: "Aktif 7 Hari Terakhir", value: stats.active_7d, icon: Zap },
    { label: "Akun Dinonaktifkan", value: stats.inactive_accounts, icon: UserX },
    { label: "Dokumen", value: stats.total_documents, icon: FileText },
    { label: "Materi", value: stats.total_materials, icon: BookOpen },
    { label: "Pertanyaan Interview", value: stats.total_questions, icon: MessageSquareText },
  ];

  return (
    <div className="animate-fade-up">
      <PageHeader title="Admin Overview" description="Ringkasan pengguna, penjualan produk, dan konten Eduwikan." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-5">
            <c.icon className="h-5 w-5 text-navy" />
            <p className="mt-3 text-2xl font-extrabold text-navy-dark">{c.value}</p>
            <p className="text-sm text-slate-500">{c.label}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-dark">Pengguna Terbaru</h2>
            <Link href="/admin/users" className="text-sm font-semibold text-navy hover:underline">
              Kelola
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-navy-100/60">
            {latest.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                <span>
                  <span className="block font-semibold text-navy-dark">{p.full_name || "-"}</span>
                  <span className="text-xs text-slate-500">{p.email}</span>
                </span>
                <span className="text-xs text-slate-400">{formatDate(p.created_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-navy-dark">
              <Activity className="h-4 w-4" /> Aktivitas Terbaru
            </h2>
            <Link href="/admin/activity" className="text-sm font-semibold text-navy hover:underline">
              Semua
            </Link>
          </div>
          <ul className="mt-4 space-y-3">
            {logs.map((l) => (
              <li key={l.id} className="text-sm">
                <span className="font-semibold text-navy-dark">{names[l.user_id ?? ""] ?? "Pengguna"}</span>{" "}
                <span className="text-slate-600">{(ADMIN_ACTION_LABEL[l.action] ?? l.action).toLowerCase()}</span>
                {typeof l.detail?.title === "string" && <span className="text-slate-500">: {l.detail.title}</span>}
                <span className="block text-xs text-slate-400">{timeAgo(l.created_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
