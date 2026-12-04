"use client";

import { CheckCircle2, ExternalLink, Loader2, Receipt, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMember } from "@/components/dashboard/member-context";
import { ProductCards } from "@/components/dashboard/product-cards";
import { Badge, Card, PageHeader } from "@/components/ui/primitives";
import { CONTACT, PRODUCT_META, formatRupiah } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Order } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const STATUS: Record<Order["status"], { label: string; tone: "green" | "yellow" | "gray" | "red" }> = {
  paid: { label: "Lunas", tone: "green" },
  pending: { label: "Menunggu bayar", tone: "yellow" },
  expired: { label: "Kedaluwarsa", tone: "gray" },
  failed: { label: "Gagal", tone: "red" },
};

export function PurchasesView() {
  const params = useSearchParams();
  const result = params.get("bayar"); // sukses | gagal
  const orderId = params.get("order");
  const { user, refresh } = useMember();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [waiting, setWaiting] = useState(result === "sukses" && !!orderId);
  const tries = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const supabase = createClient();
    async function load() {
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      const list = (data ?? []) as Order[];
      setOrders(list);
      if (result === "sukses" && orderId) {
        const o = list.find((x) => x.id === orderId);
        if (o?.status === "paid") {
          setWaiting(false);
          await refresh();
        } else if (tries.current < 20) {
          // nunggu notifikasi dari Xendit masuk (biasanya beberapa detik)
          tries.current += 1;
          timer = setTimeout(load, 3000);
        } else {
          setWaiting(false);
        }
      }
    }
    load();
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, result, orderId]);

  const justPaid = result === "sukses" && orders?.find((o) => o.id === orderId)?.status === "paid";

  return (
    <div className="animate-fade-up">
      <PageHeader title="Produk & Pembelian" description="Produk yang udah kamu punya, produk yang masih kekunci, dan riwayat pembayaranmu." />

      {result === "sukses" && (
        <div className={`mb-6 flex items-start gap-3 rounded-2xl border p-5 ${justPaid ? "border-emerald-200 bg-emerald-50" : "border-navy-100 bg-white"}`}>
          {justPaid ? <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" /> : <Loader2 className={`h-6 w-6 shrink-0 text-navy ${waiting ? "animate-spin" : ""}`} />}
          <div>
            <p className="font-bold text-navy-dark">{justPaid ? "Pembayaran berhasil! Produknya udah kebuka 🎉" : waiting ? "Lagi ngecek pembayaranmu..." : "Pembayaranmu lagi diproses"}</p>
            <p className="mt-0.5 text-sm text-slate-600">
              {justPaid
                ? "Langsung klik tombol Buka di kartu produk ya."
                : waiting
                  ? "Biasanya cuma beberapa detik. Jangan tutup halaman ini dulu."
                  : `Kalau 10 menit belum kebuka, chat admin di WhatsApp ${CONTACT.whatsappLabel} ya.`}
            </p>
          </div>
        </div>
      )}
      {result === "gagal" && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
          <XCircle className="h-6 w-6 shrink-0 text-red-600" />
          <div>
            <p className="font-bold text-navy-dark">Pembayarannya belum berhasil</p>
            <p className="mt-0.5 text-sm text-slate-600">Tenang, saldo kamu nggak kepotong. Coba beli lagi ya.</p>
          </div>
        </div>
      )}

      <ProductCards />

      <Card className="mt-8 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-navy-100/70 px-6 py-4">
          <Receipt className="h-5 w-5 text-navy" />
          <h2 className="font-bold text-navy-dark">Riwayat Pembayaran</h2>
        </div>
        {!orders || orders.length === 0 ? (
          <p className="px-6 py-8 text-sm text-slate-500">Belum ada pembayaran.</p>
        ) : (
          <ul className="divide-y divide-navy-100/60">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-navy-dark">
                    {PRODUCT_META[o.product]?.emoji} {PRODUCT_META[o.product]?.short ?? o.product} · {formatRupiah(o.amount)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(o.created_at, true)}
                    {o.payment_method ? ` · ${o.payment_method.replaceAll("_", " ")}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={STATUS[o.status].tone}>{STATUS[o.status].label}</Badge>
                  {o.status === "pending" && o.invoice_url && (
                    <a href={o.invoice_url} className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">
                      Bayar <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
