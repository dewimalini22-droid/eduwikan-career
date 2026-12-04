"use client";

import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, MessageSquareText, Target } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccessBanner } from "@/components/dashboard/access-gate";
import { ChecklistGroups } from "@/components/dashboard/checklist-groups";
import { useMember } from "@/components/dashboard/member-context";
import { Card, PageHeader } from "@/components/ui/primitives";
import { CAREER_CHECKLIST, QUESTION_CATEGORIES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";

const STAR = [
  { k: "S", t: "Situation", d: "Gambarkan konteks atau situasinya secara singkat dan jelas." },
  { k: "T", t: "Task", d: "Jelaskan tanggung jawab, target, atau tantangan yang kamu pegang." },
  { k: "A", t: "Action", d: "Ceritakan langkah konkret yang KAMU ambil. Ini bagian terpanjang." },
  { k: "R", t: "Result", d: "Tutup dengan hasil yang terukur dan pelajaran yang kamu dapat." },
];

const TIPS = [
  "Jawab dengan struktur: poin utama dulu, lalu contoh.",
  "Idealnya satu jawaban 1 sampai 2 menit, jangan bertele-tele.",
  "Gunakan angka untuk menunjukkan dampak (%, jumlah, waktu).",
  "Jujur jika tidak tahu, lalu tunjukkan cara berpikirmu.",
  "Jangan menjelekkan kampus, perusahaan, atau atasan lama.",
  "Selalu siapkan 2 sampai 3 pertanyaan untuk pewawancara.",
];

export default function InterviewPrepPage() {
  const { user, hasAccess } = useMember();
  const [counts, setCounts] = useState<{ total: number; learned: number; byCat: Record<string, number> }>({ total: 0, learned: 0, byCat: {} });

  useEffect(() => {
    if (!hasAccess) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("interview_questions").select("category"),
      supabase.from("user_progress").select("item_id", { count: "exact", head: true }).eq("user_id", user.id).eq("item_type", "question").eq("completed", true),
    ]).then(([q, p]) => {
      const byCat: Record<string, number> = {};
      (q.data ?? []).forEach((r) => (byCat[r.category] = (byCat[r.category] ?? 0) + 1));
      setCounts({ total: q.data?.length ?? 0, learned: p.count ?? 0, byCat });
    });
  }, [hasAccess, user.id]);

  const pct = counts.total ? Math.round((counts.learned / counts.total) * 100) : 0;
  const interviewGroups = CAREER_CHECKLIST.filter((g) => g.group.includes("Interview"));

  return (
    <div className="animate-fade-up">
      <AccessBanner />
      <PageHeader
        title="Interview Preparation"
        description="Latihan wawancara kerja: pelajari pertanyaan, contoh jawaban, STAR Method, dan checklist persiapan."
        action={
          <Link href="/dashboard/interview/questions" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-yellow px-5 text-sm font-semibold text-navy-dark shadow-soft hover:bg-brand-yellow-dark">
            Mulai Latihan <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <MessageSquareText className="h-6 w-6 text-navy" />
          <p className="mt-4 text-sm text-slate-500">Pertanyaan dipelajari</p>
          <p className="text-3xl font-extrabold text-navy-dark">
            {counts.learned}
            <span className="text-base font-semibold text-slate-400">/{counts.total}</span>
          </p>
          <div className="mt-3 h-2 rounded-full bg-light">
            <div className="h-2 rounded-full bg-navy" style={{ width: `${pct}%` }} />
          </div>
        </Card>
        <Card className="p-6 lg:col-span-2">
          <h2 className="font-bold text-navy-dark">Kategori Pertanyaan</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {QUESTION_CATEGORIES.map((c) => (
              <Link key={c.value} href={`/dashboard/interview/questions?kategori=${c.value}`} className="group flex items-center justify-between rounded-xl border border-navy-100/70 px-4 py-3 transition hover:border-navy hover:bg-light">
                <span>
                  <span className="block text-sm font-semibold text-navy-dark">{c.label}</span>
                  <span className="text-xs text-slate-500">{counts.byCat[c.value] ?? 0} pertanyaan</span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-navy" />
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-6">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-navy" />
          <h2 className="font-bold text-navy-dark">STAR Method Guide</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500">Kerangka menjawab pertanyaan behavioral seperti &quot;Ceritakan saat kamu menghadapi konflik&quot;.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAR.map((s) => (
            <div key={s.k} className="rounded-xl bg-light p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-lg font-extrabold text-brand-yellow">{s.k}</span>
              <p className="mt-3 font-bold text-navy-dark">{s.t}</p>
              <p className="mt-1 text-sm text-slate-600">{s.d}</p>
            </div>
          ))}
        </div>
        <Link href="/dashboard/materials/star-method" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline">
          <BookOpen className="h-4 w-4" /> Baca panduan lengkap dan contoh STAR
        </Link>
      </Card>

      <Card className="mt-6 p-6">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-brand-yellow-dark" />
          <h2 className="font-bold text-navy-dark">Tips Menjawab Pertanyaan</h2>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {TIPS.map((t) => (
            <li key={t} className="flex items-start gap-2.5 text-sm text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-navy" /> {t}
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-navy-dark">Checklist Persiapan Interview</h2>
        <ChecklistGroups groups={interviewGroups} />
      </div>
    </div>
  );
}
