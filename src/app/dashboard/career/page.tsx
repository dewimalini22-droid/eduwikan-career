"use client";

import { ArrowRight, BookOpen, Briefcase, CalendarClock, CheckCircle2, Clock, FileText, Layers, ListChecks, MessageSquareText, PlayCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AccessBanner } from "@/components/dashboard/access-gate";
import { useMember } from "@/components/dashboard/member-context";
import { Card, Spinner } from "@/components/ui/primitives";
import { CHECKLIST_TOTAL, JOB_STATUSES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import type { ActivityLog, InterviewSchedule, JobStatus, UserProgress } from "@/lib/types";
import { formatDate, timeAgo } from "@/lib/utils";

type Stats = {
  totalMateri: number;
  materiSelesai: number;
  checklistDone: number;
  totalApps: number;
  byStatus: Record<string, number>;
  upcoming: InterviewSchedule[];
  recent: UserProgress[];
  activity: ActivityLog[];
  progressPct: number;
};

const ACTION_LABEL: Record<string, string> = {
  register: "Membuat akun",
  login: "Login",
  download: "Mengunduh dokumen",
  open_template: "Membuka template",
  job_add: "Menambah lamaran",
  job_update: "Memperbarui lamaran",
  job_delete: "Menghapus lamaran",
  material_done: "Menyelesaikan materi",
  profile_update: "Memperbarui profil",
};

const ITEM_LINK: Record<string, (id: string) => string> = {
  material: (id) => `/dashboard/materials/${id}`,
  document: () => `/dashboard/documents`,
  question: () => `/dashboard/interview/questions`,
  checklist: () => `/dashboard/checklist`,
};

export default function CareerOverview() {
  const { user, profile, hasAccess } = useMember();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const [docs, mats, qs, progress, apps, sched, act] = await Promise.all([
        supabase.from("career_documents").select("id").eq("product", "career"),
        supabase.from("learning_materials").select("slug").eq("product", "career"),
        supabase.from("interview_questions").select("id", { count: "exact", head: true }),
        supabase.from("user_progress").select("*").eq("user_id", user.id).order("last_opened_at", { ascending: false }),
        supabase.from("job_applications").select("status").eq("user_id", user.id),
        supabase.from("interview_schedules").select("*").eq("user_id", user.id).gte("scheduled_at", new Date().toISOString()).order("scheduled_at").limit(4),
        supabase.from("activity_logs").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
      ]);
      const prog = (progress.data ?? []) as UserProgress[];
      const docIds = new Set((docs.data ?? []).map((d: { id: string }) => d.id));
      const matSlugs = new Set((mats.data ?? []).map((m: { slug: string }) => m.slug));
      const nDocs = docIds.size;
      const nMats = matSlugs.size;
      const nQs = qs.count ?? 0;
      const doneMats = prog.filter((p) => p.item_type === "material" && p.completed && matSlugs.has(p.item_id)).length;
      const doneQs = prog.filter((p) => p.item_type === "question" && p.completed).length;
      const doneDocs = prog.filter((p) => p.item_type === "document" && p.completed && docIds.has(p.item_id)).length;
      const checklistDone = prog.filter((p) => p.item_type === "checklist" && p.completed).length;
      const byStatus: Record<string, number> = {};
      (apps.data ?? []).forEach((a: { status: JobStatus }) => (byStatus[a.status] = (byStatus[a.status] ?? 0) + 1));

      const parts = [
        nMats ? doneMats / nMats : 0,
        nQs ? doneQs / nQs : 0,
        checklistDone / CHECKLIST_TOTAL,
      ];
      setStats({
        totalMateri: nDocs + nMats + nQs,
        materiSelesai: doneDocs + doneMats + doneQs,
        checklistDone,
        totalApps: apps.data?.length ?? 0,
        byStatus,
        upcoming: (sched.data ?? []) as InterviewSchedule[],
        recent: prog.filter((p) => p.item_type === "question" || docIds.has(p.item_id) || matSlugs.has(p.item_id)).slice(0, 3),
        activity: (act.data ?? []) as ActivityLog[],
        progressPct: Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100),
      });
    })();
  }, [user.id]);

  const firstName = (profile?.full_name || "Member").split(" ")[0];

  return (
    <div className="animate-fade-up">
      <AccessBanner product="career" />
      <div className="mb-6">
        <p className="text-sm font-semibold text-slate-500">Berkas Lengkap Career</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-dark sm:text-3xl">Semangat, {firstName} 🚀</h1>
        <p className="mt-1 text-sm text-slate-500">Yuk lanjut. Sedikit-sedikit, lama-lama siap kerja!</p>
      </div>

      {!stats ? (
        <Spinner />
      ) : (
        <>
          <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-card">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-yellow/15 blur-2xl" />
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white/70">Progress Career Preparation</p>
                <p className="mt-1 text-4xl font-extrabold text-brand-yellow">{stats.progressPct}%</p>
              </div>
              <p className="max-w-xs text-sm text-white/70">Dihitung dari materi yang udah selesai, pertanyaan interview yang udah dipelajari, dan career checklist.</p>
            </div>
            <div className="relative mt-5 h-2.5 rounded-full bg-white/15">
              <div className="h-2.5 rounded-full bg-brand-yellow transition-all" style={{ width: `${stats.progressPct}%` }} />
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard icon={Layers} label="Total Materi" value={hasAccess ? stats.totalMateri : "-"} />
            <StatCard icon={CheckCircle2} label="Materi Selesai" value={stats.materiSelesai} />
            <StatCard icon={CalendarClock} label="Jadwal Interview" value={stats.upcoming.length} />
            <StatCard icon={Briefcase} label="Total Lamaran" value={stats.totalApps} />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-navy-dark">Continue Your Preparation</h2>
                <Link href="/dashboard/materials" className="text-sm font-semibold text-navy hover:underline">
                  Semua materi
                </Link>
              </div>
              {stats.recent.length === 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { href: "/dashboard/documents/cv-ats", icon: FileText, label: "Mulai dari bikin CV ATS" },
                    { href: "/dashboard/interview/questions", icon: MessageSquareText, label: "Latihan pertanyaan interview" },
                    { href: "/dashboard/checklist", icon: ListChecks, label: "Isi career checklist kamu" },
                  ].map((s) => (
                    <Link key={s.href} href={s.href} className="group rounded-xl border border-navy-100/70 p-4 transition hover:border-navy hover:bg-light">
                      <s.icon className="h-5 w-5 text-navy" />
                      <p className="mt-3 text-sm font-semibold text-navy-dark">{s.label}</p>
                      <ArrowRight className="mt-2 h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-navy" />
                    </Link>
                  ))}
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-navy-100/60">
                  {stats.recent.map((r) => (
                    <li key={r.item_type + r.item_id}>
                      <Link href={ITEM_LINK[r.item_type](r.item_id)} className="flex items-center gap-3 py-3 hover:text-navy">
                        <PlayCircle className="h-9 w-9 shrink-0 text-navy" strokeWidth={1.5} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-navy-dark">{r.item_title ?? r.item_id}</p>
                          <p className="text-xs text-slate-500">
                            {r.completed ? "Selesai" : "Belum selesai"} · dibuka {timeAgo(r.last_opened_at)}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-navy-dark">Jadwal Interview</h2>
                <Link href="/dashboard/tracker" className="text-sm font-semibold text-navy hover:underline">
                  Tracker
                </Link>
              </div>
              {stats.upcoming.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Belum ada jadwal interview. Kalau udah dapet panggilan, catat di Job Tracker ya.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {stats.upcoming.map((s) => (
                    <li key={s.id} className="rounded-xl bg-light p-3">
                      <p className="text-sm font-semibold text-navy-dark">{s.company_name}</p>
                      <p className="text-xs text-slate-500">{s.position}</p>
                      <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-yellow-50 px-2 py-0.5 text-xs font-semibold text-[#8a6a00]">
                        <Clock className="h-3 w-3" /> {formatDate(s.scheduled_at, true)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="p-6">
              <h2 className="font-bold text-navy-dark">Status Lamaran</h2>
              <ul className="mt-4 space-y-2.5">
                {JOB_STATUSES.map((s) => (
                  <li key={s.value} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{s.label}</span>
                    <span className="font-bold text-navy-dark">{stats.byStatus[s.value] ?? 0}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <h2 className="font-bold text-navy-dark">Career Checklist</h2>
              <p className="mt-4 text-3xl font-extrabold text-navy">
                {stats.checklistDone}
                <span className="text-base font-semibold text-slate-400">/{CHECKLIST_TOTAL}</span>
              </p>
              <div className="mt-3 h-2 rounded-full bg-light">
                <div className="h-2 rounded-full bg-navy" style={{ width: `${(stats.checklistDone / CHECKLIST_TOTAL) * 100}%` }} />
              </div>
              <Link href="/dashboard/checklist" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">
                Lanjutkan checklist <ArrowRight className="h-4 w-4" />
              </Link>
            </Card>
            <Card className="p-6">
              <h2 className="font-bold text-navy-dark">Aktivitas Terakhir</h2>
              {stats.activity.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Belum ada aktivitas. Yuk mulai!</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {stats.activity.map((a) => (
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
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof FileText; label: string; value: number | string }) {
  return (
    <Card className="p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 text-2xl font-extrabold text-navy-dark">{value}</p>
      <p className="text-sm text-slate-500">{label}</p>
    </Card>
  );
}
