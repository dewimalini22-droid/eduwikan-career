"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { PRODUCT_META, formatRupiah } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [items, setItems] = useState<Product[] | null>(null);

  useEffect(() => {
    createClient()
      .from("products")
      .select("*")
      .order("sort_order")
      .then(({ data }) => setItems((data ?? []) as Product[]));
  }, []);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Produk & Harga" description="Atur nama, harga, dan masa aktif tiap produk. Tombol Beli baru muncul kalau 'Jual online' dicentang dan harganya diisi." />
      {!items ? (
        <Spinner />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {items.map((p) => (
            <ProductForm key={p.slug} initial={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductForm({ initial }: { initial: Product }) {
  const toast = useToast();
  const [f, setF] = useState({
    name: initial.name,
    tagline: initial.tagline ?? "",
    description: initial.description ?? "",
    price: String(initial.price || ""),
    access_days: initial.access_days ? String(initial.access_days) : "",
    is_for_sale: initial.is_for_sale,
  });
  const [saving, setSaving] = useState(false);
  const meta = PRODUCT_META[initial.slug];
  const price = parseInt(f.price.replace(/\D/g, ""), 10) || 0;

  async function save() {
    if (f.is_for_sale && price < 10000) return toast.error("Harga minimal Rp10.000 biar bisa dibayar lewat Xendit.");
    const days = f.access_days ? parseInt(f.access_days, 10) : null;
    if (days !== null && (!Number.isFinite(days) || days <= 0)) return toast.error("Masa aktif harus angka hari, atau kosongkan buat selamanya.");
    setSaving(true);
    const { error } = await createClient()
      .from("products")
      .update({ name: f.name.trim(), tagline: f.tagline.trim() || null, description: f.description.trim() || null, price, access_days: days, is_for_sale: f.is_for_sale })
      .eq("slug", initial.slug);
    setSaving(false);
    if (error) return toast.error("Gagal menyimpan: " + error.message);
    toast.success(`${meta.short} disimpan.`);
  }

  return (
    <Card className="flex flex-col p-6">
      <p className="text-sm font-bold text-slate-500">
        {meta.emoji} {meta.short}
      </p>
      <div className="mt-4 flex-1 space-y-4">
        <Field label="Nama produk">
          <Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </Field>
        <Field label="Tagline">
          <Input value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} />
        </Field>
        <Field label="Deskripsi">
          <Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Harga (Rp)" hint={price ? formatRupiah(price) : "Belum diisi"}>
            <Input inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} placeholder="99000" />
          </Field>
          <Field label="Masa aktif (hari)" hint="Kosong = selamanya">
            <Input inputMode="numeric" value={f.access_days} onChange={(e) => setF({ ...f, access_days: e.target.value.replace(/\D/g, "") })} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-navy-dark">
          <input type="checkbox" checked={f.is_for_sale} onChange={(e) => setF({ ...f, is_for_sale: e.target.checked })} className="h-4 w-4 accent-navy" />
          Jual online (tampilkan tombol Beli)
        </label>
        {!f.is_for_sale && <p className="text-xs text-slate-500">Kalau nggak dicentang, pembeli diarahkan chat admin via WhatsApp.</p>}
      </div>
      <Button variant="navy" className="mt-6" onClick={save} loading={saving}>
        <Save className="h-4 w-4" /> Simpan
      </Button>
    </Card>
  );
}
