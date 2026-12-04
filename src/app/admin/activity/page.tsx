"use client";

import { useEffect, useState } from "react";
import { ADMIN_ACTION_LABEL, useUserNames } from "@/components/admin/use-user-names";
import { Button, PageHeader, Select, Spinner } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import type { ActivityLog } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const PAGE = 50;

export default function AdminActivityPage() {
  const [logs, setLogs] = useState<ActivityLog[] | null>(null);
  const [action, setAction] = useState("all");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const names = useUserNames((logs ?? []).map((l) => l.user_id));

  useEffect(() => {
    let q = createClient().from("activity_logs").select("*").order("created_at", { ascending: false }).range(page * PAGE, page * PAGE + PAGE);
    if (action !== "all") q = q.eq("action", action);
    q.then(({ data }) => {
      const rows = (data ?? []) as ActivityLog[];
      setHasMore(rows.length > PAGE);
      setLogs((prev) => (page === 0 ? rows.slice(0, PAGE) : [...(prev ?? []), ...rows.slice(0, PAGE)]));
    });
  }, [action, page]);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Aktivitas Pengguna"
        description="Log login, download, dan perubahan data oleh pengguna maupun admin."
        action={
          <Select
            value={action}
            onChange={(e) => {
              setLogs(null);
              setPage(0);
              setAction(e.target.value);
            }}
            className="sm:w-60"
          >
            <option value="all">Semua aktivitas</option>
            {Object.entries(ADMIN_ACTION_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        }
      />
      {!logs ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-navy-100/70 bg-white shadow-soft">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-light text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Aktivitas</th>
                <th className="px-4 py-3">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100/60">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(l.created_at, true)}</td>
                  <td className="px-4 py-3 font-semibold text-navy-dark">{names[l.user_id ?? ""] ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-700">{ADMIN_ACTION_LABEL[l.action] ?? l.action}</td>
                  <td className="px-4 py-3 text-slate-500">{typeof l.detail?.title === "string" ? l.detail.title : ""}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                    Belum ada aktivitas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {hasMore && (
        <div className="mt-4 text-center">
          <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
            Muat lebih banyak
          </Button>
        </div>
      )}
    </div>
  );
}
