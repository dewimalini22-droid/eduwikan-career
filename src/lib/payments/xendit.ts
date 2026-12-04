import "server-only";
import { timingSafeEqual } from "node:crypto";

const API = process.env.XENDIT_API_URL ?? "https://api.xendit.co";

export type XenditInvoice = {
  id: string;
  external_id: string;
  status: "PENDING" | "PAID" | "SETTLED" | "EXPIRED" | string;
  amount: number;
  paid_amount?: number;
  payer_email?: string;
  invoice_url: string;
  payment_method?: string;
  payment_channel?: string;
  paid_at?: string;
};

export function xenditConfigured() {
  return !!process.env.XENDIT_SECRET_KEY;
}

function authHeader() {
  const key = process.env.XENDIT_SECRET_KEY;
  if (!key) throw new Error("XENDIT_SECRET_KEY belum diatur.");
  return "Basic " + Buffer.from(key + ":").toString("base64");
}

export async function createInvoice(input: {
  externalId: string;
  amount: number;
  description: string;
  payerEmail: string;
  customerName?: string;
  successUrl: string;
  failureUrl: string;
  itemName: string;
}): Promise<XenditInvoice> {
  const res = await fetch(`${API}/v2/invoices`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({
      external_id: input.externalId,
      amount: input.amount,
      currency: "IDR",
      description: input.description,
      payer_email: input.payerEmail,
      invoice_duration: 86400, // 24 jam
      customer: { given_names: input.customerName || input.payerEmail, email: input.payerEmail },
      success_redirect_url: input.successUrl,
      failure_redirect_url: input.failureUrl,
      items: [{ name: input.itemName, quantity: 1, price: input.amount }],
    }),
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message ?? `Xendit error ${res.status}`);
  return json as XenditInvoice;
}

export async function getInvoice(id: string): Promise<XenditInvoice | null> {
  const res = await fetch(`${API}/v2/invoices/${encodeURIComponent(id)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as XenditInvoice;
}

/** Cocokkan header x-callback-token dengan token verifikasi dari dashboard Xendit. */
export function validCallbackToken(received: string | null) {
  const expected = process.env.XENDIT_CALLBACK_TOKEN;
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
