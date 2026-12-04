"use client";

import { Check, ChevronDown, Lightbulb, MessageSquareQuote, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AccessBanner, AccessGate } from "@/components/dashboard/access-gate";
import { useMember } from "@/components/dashboard/member-context";
import { EmptyState, Input, PageHeader, Spinner } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { QUESTION_CATEGORIES } from "@/lib/constants";
import { setCompleted } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import type { InterviewQuestion } from "@/lib/types";

export function QuestionsBrowser() {
  const { user, hasAccess } = useMember();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const active = params.get("kategori") ?? "all";
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [learned, setLearned] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!hasAccess) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("interview_questions").select("*").order("category").order("sort_order"),
      supabase.from("user_progress").select("item_id").eq("user_id", user.id).eq("item_type", "question").eq("completed", true),
    ]).then(([q, p]) => {
      if (q.error) toast.error(q.error.message);
      setQuestions((q.data ?? []) as InterviewQuestion[]);
      setLearned(new Set((p.data ?? []).map((x) => x.item_id)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasAccess, user.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (questions ?? []).filter(
      (x) =>
        (active === "all" || x.category === active) &&
        (!onlyUnlearned || !learned.has(x.id)) &&
        (!q || x.question.toLowerCase().includes(q) || x.sample_answer?.toLowerCase().includes(q)),
    );
  }, [questions, active, query, onlyUnlearned, learned]);

  async function toggle(q: InterviewQuestion) {
    const value = !learned.has(q.id);
    const next = new Set(learned);
    if (value) next.add(q.id);
    else next.delete(q.id);
    setLearned(next);
    const err = await setCompleted(user.id, "question", q.id, q.question, value);
    if (err) {
      toast.error("Gagal menyimpan: " + err.message);
      setLearned(learned);
    }
  }

  const setCat = (c: string) => router.replace(c === "all" ? "/dashboard/interview/questions" : `/dashboard/interview/questions?kategori=${c}`, { scroll: false });
  const catInfo = QUESTION_CATEGORIES.find((c) => c.value === active);
  const totalInCat = (questions ?? []).filter((x) => active === "all" || x.category === active);
  const learnedInCat = totalInCat.filter((x) => learned.has(x.id)).length;

  return (
    <div className="animate-fade-up">
      <AccessBanner />
      <PageHeader title="Interview Questions" description={catInfo?.description ?? "Pertanyaan interview lengkap sama contoh jawaban dan tipsnya. Centang yang udah kamu kuasai."} />
      <AccessGate>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {[{ value: "all", label: "Semua" }, ...QUESTION_CATEGORIES].map((c) => (
            <button
              key={c.value}
              onClick={() => setCat(c.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${active === c.value ? "bg-navy text-white" : "border border-navy-100 bg-white text-slate-600 hover:border-navy hover:text-navy"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Cari pertanyaan..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={onlyUnlearned} onChange={(e) => setOnlyUnlearned(e.target.checked)} className="h-4 w-4 accent-navy" />
            Tampilkan yang belum dipelajari aja
          </label>
          <span className="text-sm font-semibold text-navy">
            {learnedInCat}/{totalInCat.length} dipelajari
          </span>
        </div>

        {!questions ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon={<Search className="h-6 w-6" />} title="Nggak ketemu pertanyaannya" description="Coba ganti kata kunci atau kategorinya." />
        ) : (
          <ul className="space-y-3">
            {filtered.map((q, idx) => {
              const isOpen = openId === q.id;
              const isLearned = learned.has(q.id);
              return (
                <li key={q.id} className={`overflow-hidden rounded-2xl border bg-white shadow-soft transition ${isLearned ? "border-emerald-200" : "border-navy-100/70"}`}>
                  <div className="flex items-start gap-3 p-4 sm:p-5">
                    <button
                      onClick={() => toggle(q)}
                      aria-pressed={isLearned}
                      title={isLearned ? "Tandai belum dipelajari" : "Tandai sudah dipelajari"}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${isLearned ? "border-emerald-600 bg-emerald-600 text-white" : "border-navy-100 hover:border-navy"}`}
                    >
                      {isLearned && <Check className="h-4 w-4" strokeWidth={3} />}
                    </button>
                    <button onClick={() => setOpenId(isOpen ? null : q.id)} className="flex flex-1 items-start justify-between gap-3 text-left">
                      <span>
                        <span className="text-xs font-semibold text-slate-400">
                          #{idx + 1} · {QUESTION_CATEGORIES.find((c) => c.value === q.category)?.label}
                        </span>
                        <span className="mt-0.5 block font-semibold text-navy-dark">{q.question}</span>
                      </span>
                      <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-navy transition ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                  </div>
                  {isOpen && (
                    <div className="space-y-3 border-t border-navy-100/60 bg-light/50 p-4 sm:p-5 sm:pl-14">
                      {q.sample_answer && (
                        <div>
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy">
                            <MessageSquareQuote className="h-4 w-4" /> Contoh jawaban
                          </p>
                          <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">{q.sample_answer}</p>
                        </div>
                      )}
                      {q.tips && (
                        <div className="rounded-xl bg-yellow-50 p-3.5">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#8a6a00]">
                            <Lightbulb className="h-4 w-4" /> Tips
                          </p>
                          <p className="mt-1 text-sm text-slate-700">{q.tips}</p>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </AccessGate>
    </div>
  );
}
