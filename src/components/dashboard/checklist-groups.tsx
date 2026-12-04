"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useMember } from "@/components/dashboard/member-context";
import { Card, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { CAREER_CHECKLIST } from "@/lib/constants";
import { setCompleted } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";

export function ChecklistGroups({ groups = CAREER_CHECKLIST, onChange }: { groups?: typeof CAREER_CHECKLIST; onChange?: (done: Set<string>) => void }) {
  const { user, hasAccess } = useMember();
  const toast = useToast();
  const [done, setDone] = useState<Set<string> | null>(null);

  useEffect(() => {
    createClient()
      .from("user_progress")
      .select("item_id")
      .eq("user_id", user.id)
      .eq("item_type", "checklist")
      .eq("completed", true)
      .then(({ data }) => {
        const s = new Set((data ?? []).map((d) => d.item_id));
        setDone(s);
        onChange?.(s);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  async function toggle(id: string, label: string) {
    if (!done) return;
    if (!hasAccess) return toast.info("Checklist bisa diisi setelah akses produk aktif.");
    const value = !done.has(id);
    const next = new Set(done);
    if (value) next.add(id);
    else next.delete(id);
    setDone(next);
    onChange?.(next);
    const err = await setCompleted(user.id, "checklist", id, label, value);
    if (err) {
      toast.error("Gagal menyimpan: " + err.message);
      setDone(done);
      onChange?.(done);
    }
  }

  if (!done) return <Spinner />;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {groups.map((g) => {
        const count = g.items.filter((i) => done.has(i.id)).length;
        return (
          <Card key={g.group} className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-navy-dark">{g.group}</h3>
              <span className="text-xs font-semibold text-slate-500">
                {count}/{g.items.length}
              </span>
            </div>
            <ul className="space-y-1">
              {g.items.map((i) => {
                const checked = done.has(i.id);
                return (
                  <li key={i.id}>
                    <button onClick={() => toggle(i.id, i.label)} className="flex w-full items-start gap-3 rounded-lg px-2 py-2 text-left text-sm transition hover:bg-light" aria-pressed={checked}>
                      <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${checked ? "border-navy bg-navy text-brand-yellow" : "border-navy-100 bg-white"}`}>
                        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <span className={checked ? "text-slate-400 line-through" : "text-navy-dark"}>{i.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
