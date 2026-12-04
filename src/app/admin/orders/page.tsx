"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useUserNames } from "@/components/admin/use-user-names";
import { Badge, Input, PageHeader, Select, Spinner } from "@/components/ui/primitives";
import { PRODUCT_META, formatRupiah } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STATUS: Record<Order["status"], { label: string; tone: "green" | "yellow" | "gray" | "red" }> = {
  paid: { label: "Lunas", tone: "green" },
  pending: { label: "Menunggu bayar", tone: "yellow" },
  expired: { label: "Kedaluwarsa", tone: "gray" },
  failed: { label: "Gagal", tone: "red" },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const names = useUserNames(orders?.map((o) => o.user_id) ?? []);

  useEffect(() => {
    createClient()
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500)
      .then(({ data }) => setOrders((data ?? []) as Order[]));
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (orders ?? []).filter((o) => (status === "all" || o.status === status) && (!s || (names[o.user_id] ?? "").toLowerCase().includes(s) || o.id.includes(s)));
  }, [orders, status, q, names]);

  const total = list.filter((o) => o.status === "paid").reduce((a, o) => a + o.amount, 0);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Pembayaran" description="Semua tagihan Xendit. Order lunas otomatis membuka akses produk pembelinya." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input placeholder="Cari nama pembeli atau ID order..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-48">
          <option value="all">Semua status</option>
          <option value="paid">Lunas</option>
          <option value="pending">Menunggu bayar</option>
          <option value="expired">Kedaluwarsa</option>
          <option value="failed">Gagal</option>
        </Select>
      </div>
      {!orders ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-light text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Pembeli</th>
                <th className="px-4 py-3">Produk</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Metode</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100/60">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-light/50">
                  <td className="px-4 py-3 text-slate-600">{formatDate(o.paid_at ?? o.created_at, true)}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-dark">{names[o.user_id] ?? "-"}</p>
                    <p className="font-mono text-[11px] text-slate-400">{o.id.slice(0, 8)}</p>
                  </td>
                  <td className="px-4 py-3">
                    {PRODUCT_META[o.product]?.emoji} {PRODUCT_META[o.product]?.short ?? o.product}
                  </td>
                  <td className="px-4 py-3 font-semibold text-navy-dark">{formatRupiah(o.amount)}</td>
                  <td className="px-4 py-3 text-slate-600">{o.payment_method?.replaceAll("_", " ") ?? "-"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Belum ada pembayaran.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <p className="border-t border-navy-100/70 px-4 py-3 text-right text-sm text-slate-600">
            Total lunas (sesuai filter): <b className="text-navy-dark">{formatRupiah(total)}</b>
          </p>
        </div>
      )}
    </div>
  );
}
