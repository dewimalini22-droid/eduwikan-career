import { createClient } from "@supabase/supabase-js";
import type { NextRequest, NextResponse } from "next/server";
import { SUPABASE_URL } from "@/lib/supabase/env";

export const REF_COOKIE = "ew_ref";
export const REF_DAYS = 30;
export const REF_RE = /^[a-z0-9][a-z0-9-]{2,23}$/;

/** Ambil kode ?ref= dari URL kalau valid dan beda dari cookie yang ada. */
export function newRefFrom(request: NextRequest): string | null {
  const raw = request.nextUrl.searchParams.get("ref")?.trim().toLowerCase();
  if (!raw || !REF_RE.test(raw)) return null;
  if (request.cookies.get(REF_COOKIE)?.value === raw) return null;
  return raw;
}

/** Simpan kode referral 30 hari (last click wins) + catat klik. */
export async function applyRef(response: NextResponse, code: string | null) {
  if (!code) return response;
  response.cookies.set(REF_COOKIE, code, { maxAge: REF_DAYS * 86400, path: "/", sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (key && SUPABASE_URL) {
    try {
      const admin = createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
      await admin.rpc("track_affiliate_click", { p_code: code });
    } catch {
      // klik gagal dicatat bukan masalah besar; cookie tetap tersimpan
    }
  }
  return response;
}
