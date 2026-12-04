import { NextResponse, type NextRequest } from "next/server";
import { REF_COOKIE, REF_RE } from "@/lib/affiliate";
import { createInvoice, xenditConfigured } from "@/lib/payments/xendit";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** User login klik "Beli": bikin order + invoice Xendit, balikin link bayar. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Login dulu ya sebelum beli." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const slug = String(body?.product ?? "");

  if (!xenditConfigured()) {
    return NextResponse.json({ error: "Pembayaran online belum diaktifkan. Hubungi admin via WhatsApp ya." }, { status: 503 });
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }

  const { data: product } = await admin.from("products").select("*").eq("slug", slug).maybeSingle();
  if (!product || !product.is_for_sale || product.price <= 0) {
    return NextResponse.json({ error: "Produk ini belum bisa dibeli online." }, { status: 400 });
  }

  // sudah punya akses selamanya? nggak perlu bayar lagi
  const { data: access } = await admin.from("product_access").select("status,expires_at").eq("user_id", auth.user.id).eq("product", slug).maybeSingle();
  if (access?.status === "active" && !access.expires_at) {
    return NextResponse.json({ error: "Kamu udah punya produk ini kok." }, { status: 409 });
  }

  // pakai lagi tagihan yang masih berlaku biar nggak dobel
  const { data: pending } = await admin
    .from("orders")
    .select("id,invoice_url,amount,created_at")
    .eq("user_id", auth.user.id)
    .eq("product", slug)
    .eq("status", "pending")
    .gt("created_at", new Date(Date.now() - 23 * 3600 * 1000).toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (pending?.invoice_url && pending.amount === product.price && !request.cookies.get(REF_COOKIE)) {
    return NextResponse.json({ invoice_url: pending.invoice_url, order_id: pending.id });
  }

  // affiliate dari link ?ref= (cookie 30 hari). Beli lewat link sendiri nggak dihitung.
  let affiliateId: string | null = null;
  const ref = request.cookies.get(REF_COOKIE)?.value;
  if (ref && REF_RE.test(ref)) {
    const { data: aff } = await admin.from("affiliates").select("user_id").eq("code", ref).eq("status", "approved").maybeSingle();
    if (aff && aff.user_id !== auth.user.id) affiliateId = aff.user_id;
  }

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({ user_id: auth.user.id, product: slug, amount: product.price, affiliate_id: affiliateId })
    .select("id")
    .single();
  if (orderErr || !order) return NextResponse.json({ error: "Gagal bikin order: " + (orderErr?.message ?? "") }, { status: 500 });

  const site = (process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin).replace(/\/$/, "");
  const { data: profile } = await admin.from("profiles").select("full_name").eq("id", auth.user.id).maybeSingle();

  try {
    const invoice = await createInvoice({
      externalId: order.id,
      amount: product.price,
      description: `Eduwikan - ${product.name}`,
      itemName: product.name,
      payerEmail: auth.user.email ?? "",
      customerName: profile?.full_name ?? undefined,
      successUrl: `${site}/dashboard/produk?bayar=sukses&order=${order.id}`,
      failureUrl: `${site}/dashboard/produk?bayar=gagal&order=${order.id}`,
    });
    await admin.from("orders").update({ provider_invoice_id: invoice.id, invoice_url: invoice.invoice_url }).eq("id", order.id);
    return NextResponse.json({ invoice_url: invoice.invoice_url, order_id: order.id });
  } catch (e) {
    await admin.from("orders").update({ status: "failed" }).eq("id", order.id);
    return NextResponse.json({ error: "Gagal nyambung ke Xendit: " + (e as Error).message }, { status: 502 });
  }
}
