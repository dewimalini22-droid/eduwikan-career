"use client";

import { MessageCircle, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import { buttonClass, type Size, type Variant } from "@/components/ui/button-class";
import { useToast } from "@/components/ui/toast";
import { CONTACT, formatRupiah } from "@/lib/constants";
import type { Product } from "@/lib/types";

/** Tombol beli: bikin invoice Xendit lewat server, lalu pindah ke halaman bayar. */
export function BuyButton({ product, variant = "primary", size = "md", className = "", label }: { product: Product | undefined; variant?: Variant; size?: Size; className?: string; label?: string }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  if (!product || !product.is_for_sale || product.price <= 0) {
    const text = encodeURIComponent(`Halo kak, aku mau beli ${product?.name ?? "produk Eduwikan"} dong`);
    return (
      <a href={`${CONTACT.whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)}>
        <MessageCircle className="h-4 w-4" /> {label ?? "Tanya Admin via WhatsApp"}
      </a>
    );
  }

  async function buy() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: product!.slug }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.invoice_url) throw new Error(json.error ?? "Gagal bikin tagihan");
      window.location.assign(json.invoice_url);
    } catch (e) {
      toast.error((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <Button variant={variant} size={size} className={className} onClick={buy} loading={loading}>
      {!loading && <ShoppingBag className="h-4 w-4" />} {label ?? `Beli ${formatRupiah(product.price)}`}
    </Button>
  );
}
