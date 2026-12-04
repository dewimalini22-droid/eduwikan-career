import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { EMAIL_RE } from "@/lib/utils";

/** Admin menambah pengguna baru (langsung terverifikasi). */
export async function POST(request: NextRequest) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;

  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  const fullName = String(body?.full_name ?? "").trim();
  const role = body?.role === "admin" ? "admin" : "member";
  const VALID = ["excel", "accounting", "career"];
  const products: string[] = Array.isArray(body?.products) ? body.products.filter((x: unknown) => typeof x === "string" && VALID.includes(x)) : [];
  const expiresAt = body?.expires_at ? new Date(body.expires_at).toISOString() : null;

  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Password minimal 8 karakter." }, { status: 400 });
  if (fullName.length < 3) return NextResponse.json({ error: "Nama minimal 3 karakter." }, { status: 400 });

  let admin;
  try {
    admin = createAdminClient();
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error || !data.user) return NextResponse.json({ error: error?.message ?? "Gagal membuat user." }, { status: 400 });

  const uid = data.user.id;
  // trigger handle_new_user sudah membuat baris default; perbarui sesuai input admin
  await admin.from("user_roles").upsert({ user_id: uid, role });
  if (products.length) {
    await admin.from("product_access").upsert(
      products.map((product) => ({
        user_id: uid,
        product,
        status: "active",
        source: "admin",
        activated_at: new Date().toISOString(),
        activated_by: guard.userId,
        expires_at: expiresAt,
      })),
    );
  }
  await admin.from("activity_logs").insert({ user_id: guard.userId, action: "admin_create_user", detail: { title: email } });

  return NextResponse.json({ id: uid });
}
