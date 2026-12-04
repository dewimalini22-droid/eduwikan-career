"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Peta user_id -> nama/email untuk tampilan admin. */
export function useUserNames(ids: (string | null)[]) {
  const [names, setNames] = useState<Record<string, string>>({});
  const key = [...new Set(ids.filter(Boolean))].sort().join(",");
  useEffect(() => {
    if (!key) return;
    createClient()
      .from("profiles")
      .select("id,full_name,email")
      .in("id", key.split(","))
      .then(({ data }) => {
        const m: Record<string, string> = {};
        (data ?? []).forEach((p) => (m[p.id] = p.full_name || p.email));
        setNames(m);
      });
  }, [key]);
  return names;
}

export const ADMIN_ACTION_LABEL: Record<string, string> = {
  register: "Mendaftar akun",
  purchase: "Membeli produk",
  admin_affiliate_payout: "Transfer komisi affiliate",
  login: "Login",
  download: "Mengunduh dokumen",
  open_template: "Membuka template",
  job_add: "Menambah lamaran",
  job_update: "Memperbarui lamaran",
  job_delete: "Menghapus lamaran",
  material_done: "Menyelesaikan materi",
  profile_update: "Memperbarui profil",
  admin_create_user: "Admin menambah pengguna",
  admin_activate_user: "Admin mengaktifkan akun",
  admin_deactivate_user: "Admin menonaktifkan akun",
  admin_delete_user: "Admin menghapus pengguna",
  admin_membership: "Admin mengubah membership",
};
