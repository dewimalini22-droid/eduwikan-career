import { NextResponse, type NextRequest } from "next/server";
import { getInvoice, validCallbackToken } from "@/lib/payments/xendit";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Callback "Invoice paid / expired" dari Xendit.
 * 1) cek header x-callback-token
 * 2) ambil ulang invoice langsung dari API Xendit (jangan percaya isi body begitu saja)
 * 3) tandai order lunas + buka akses produk (fungsi database mark_order_paid)
 */
export async function POST(request: NextRequest) {
  if (!validCallbackToken(request.headers.get("x-callback-token"))) {
    return NextResponse.json({ error: "invalid token" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const invoiceId = typeof body?.id === "string" ? body.id : null;
  const externalId = typeof body?.external_id === "string" ? body.external_id : null;
  if (!invoiceId || !externalId) return NextResponse.json({ ok: true, ignored: "no id" });

  const invoice = await getInvoice(invoiceId);
  if (!invoice || invoice.external_id !== externalId) {
    // contoh: tombol "Test" di dashboard Xendit kirim invoice palsu. Balas 200 tapi abaikan.
    return NextResponse.json({ ok: true, ignored: "invoice not found" });
  }

  const admin = createAdminClient();
  const status = invoice.status.toUpperCase();

  if (status === "PAID" || status === "SETTLED") {
    const { data, error } = await admin.rpc("mark_order_paid", {
      p_order_id: invoice.external_id,
      p_invoice_id: invoice.id,
      p_paid_amount: Math.round(invoice.paid_amount ?? invoice.amount),
      p_method: invoice.payment_channel || invoice.payment_method || null,
      p_paid_at: invoice.paid_at ?? new Date().toISOString(),
      p_raw: body,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    // order_not_found dll. tetap 200 supaya Xendit nggak kirim ulang terus; tercatat di respons
    return NextResponse.json({ ok: true, result: data });
  }

  if (status === "EXPIRED") {
    await admin.from("orders").update({ status: "expired" }).eq("id", invoice.external_id).eq("status", "pending");
  }
  return NextResponse.json({ ok: true });
}
