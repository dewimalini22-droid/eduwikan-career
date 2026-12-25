"use client";

import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { MemberLearningPath } from "@/components/dashboard/learning-path";
import { useMember } from "@/components/dashboard/member-context";
import { ProductCards } from "@/components/dashboard/product-cards";
import { Card } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import type { ActivityLog } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

const ACTION_LABEL: Record<string, string> = {
  register: "Membuat akun",
  login: "Login",
  download: "Mengunduh file",
  open_template: "Membuka template",
  job_add: "Menambah lamaran",
  job_update: "Memperbarui lamaran",
  job_delete: "Menghapus lamaran",
  material_done: "Menyelesaikan materi",
  profile_update: "Memperbarui profil",
  purchase: "Pembelian berhasil",
};

export default function DashboardHome() {
  const { user, profile, access } = useMember();
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const ownedCount = Object.values(access).filter(Boolean).length;

  useEffect(() => {
    createClient()
      .from("activity_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => setActivity((data ?? []) as ActivityLog[]));
  }, [user.id]);

  const firstName = (profile?.full_name || "Member").split(" ")[0];

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-dark sm:text-3xl">Halo, {firstName} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">
          {ownedCount === 0
            ? "Pilih produk yang mau kamu pelajari duluan. Sekali bayar, aksesnya buat kamu."
            : `Kamu punya ${ownedCount} dari 3 produk Eduwikan. Yuk lanjut belajar!`}
        </p>
      </div>

      <MemberLearningPath />

      <h2 className="mb-4 mt-10 text-lg font-extrabold text-navy-dark">Produk Eduwikan</h2>
      <ProductCards />

      <Card className="mt-8 p-6">
        <h2 className="font-bold text-navy-dark">Aktivitas Terakhir</h2>
        {activity.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Belum ada aktivitas. Yuk mulai!</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {activity.map((a) => (
              <li key={a.id} className="flex items-start gap-2.5 text-sm">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-navy/60" />
                <div>
                  <p className="text-navy-dark">
                    {ACTION_LABEL[a.action] ?? a.action}
                    {typeof a.detail?.title === "string" ? `: ${a.detail.title}` : ""}
                  </p>
                  <p className="text-xs text-slate-400">{timeAgo(a.created_at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
