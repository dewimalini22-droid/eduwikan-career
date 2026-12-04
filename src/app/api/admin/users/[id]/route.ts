import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createAdminClient } from "@/lib/supabase/admin";

/** Aktifkan / nonaktifkan akun (juga memblokir login di Supabase Auth). */
export async function PATCH(request: NextRequest, ctx: RouteContext<"/api/admin/users/[id]">) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;
  const { id } = await ctx.params;
  if (id === guard.userId) return NextResponse.json({ error: "Kamu tidak bisa menonaktifkan akunmu sendiri." }, { status: 400 });

  const body = await request.json().catch(() => null);
  const isActive = Boolean(body?.is_active);

  try {
    const admin = createAdminClient();
    const { error: banErr } = await admin.auth.admin.updateUserById(id, { ban_duration: isActive ? "none" : "876000h" });
    if (banErr) return NextResponse.json({ error: banErr.message }, { status: 400 });
    const { error } = await admin.from("profiles").update({ is_active: isActive }).eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await admin.from("activity_logs").insert({ user_id: guard.userId, action: isActive ? "admin_activate_user" : "admin_deactivate_user", detail: { target: id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}

/** Hapus akun permanen. */
export async function DELETE(_request: NextRequest, ctx: RouteContext<"/api/admin/users/[id]">) {
  const guard = await requireAdmin();
  if ("response" in guard) return guard.response;
  const { id } = await ctx.params;
  if (id === guard.userId) return NextResponse.json({ error: "Kamu tidak bisa menghapus akunmu sendiri." }, { status: 400 });

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await admin.from("activity_logs").insert({ user_id: guard.userId, action: "admin_delete_user", detail: { target: id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
