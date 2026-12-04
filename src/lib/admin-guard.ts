import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Pastikan pemanggil adalah admin aktif. Mengembalikan user id atau response error. */
export async function requireAdmin(): Promise<{ userId: string } | { response: NextResponse }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { response: NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 }) };
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) return { response: NextResponse.json({ error: "Akses ditolak." }, { status: 403 }) };
  return { userId: data.user.id };
}
