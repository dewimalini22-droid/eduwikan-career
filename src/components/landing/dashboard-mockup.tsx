import { BookOpen, Briefcase, CalendarClock, CheckCircle2, FileText, LayoutDashboard, ListChecks, MessageSquareText, Presentation } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

/** Mockup visual dashboard (ilustrasi statis untuk landing page). */
export function DashboardMockup({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card" aria-hidden="true">
      <div className="flex items-center gap-1.5 border-b border-navy-100/70 bg-light px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        <span className="ml-3 hidden h-5 flex-1 rounded-md bg-white px-2 text-[10px] leading-5 text-slate-400 sm:block">eduwikan.id/dashboard</span>
      </div>
      <div className="flex">
        <aside className="hidden w-40 shrink-0 flex-col gap-1 bg-navy p-3 text-[11px] text-white/70 sm:flex">
          <div className="mb-3 flex items-center gap-2">
            <LogoMark className="h-6 w-6" />
            <span className="text-[11px] font-bold text-white">EDUWIKAN</span>
          </div>
          {[
            [LayoutDashboard, "Dashboard", true],
            [FileText, "CV ATS"],
            [Presentation, "Portfolio"],
            [MessageSquareText, "Interview"],
            [Briefcase, "Job Tracker"],
            [ListChecks, "Checklist"],
          ].map(([Icon, label, active]) => {
            const I = Icon as typeof FileText;
            return (
              <div key={label as string} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${active ? "bg-white/10 font-semibold text-white" : ""}`}>
                <I className={`h-3.5 w-3.5 ${active ? "text-brand-yellow" : ""}`} /> {label as string}
              </div>
            );
          })}
        </aside>
        <div className="flex-1 space-y-3 bg-white p-4">
          <div>
            <p className="text-[10px] text-slate-400">Welcome back,</p>
            <p className="text-sm font-bold text-navy-dark">Nadia Putri 👋</p>
          </div>
          <div className="rounded-xl bg-navy p-3 text-white">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Progress Career Preparation</span>
              <span className="font-bold text-brand-yellow">72%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-white/15">
              <div className="h-2 w-[72%] rounded-full bg-brand-yellow" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["Total Lamaran", "24", Briefcase],
              ["Interview", "3", CalendarClock],
              ["Materi Selesai", "18", BookOpen],
            ].map(([label, value, Icon]) => {
              const I = Icon as typeof FileText;
              return (
                <div key={label as string} className="rounded-xl border border-navy-100/70 p-2.5">
                  <I className="h-3.5 w-3.5 text-navy" />
                  <p className="mt-1.5 text-base font-extrabold text-navy-dark">{value as string}</p>
                  <p className="text-[9px] text-slate-500">{label as string}</p>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-1.5 text-[10px] font-bold text-navy-dark">Jadwal Interview</p>
              {[
                ["PT Maju Jaya", "Sen, 10:00"],
                ["Bank Nusantara", "Rab, 14:00"],
              ].map(([c, t]) => (
                <div key={c} className="flex items-center justify-between border-t border-navy-100/50 py-1 text-[10px] first:border-0">
                  <span className="truncate text-slate-600">{c}</span>
                  <span className="whitespace-nowrap rounded bg-yellow-50 px-1.5 font-semibold text-[#8a6a00]">{t}</span>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-1.5 text-[10px] font-bold text-navy-dark">Checklist Persiapan</p>
              {["CV ATS final", "Riset perusahaan", "Latihan STAR"].map((c, i) => (
                <div key={c} className="flex items-center gap-1.5 py-0.5 text-[10px] text-slate-600">
                  <CheckCircle2 className={`h-3 w-3 ${i < 2 ? "text-emerald-500" : "text-slate-300"}`} /> {c}
                </div>
              ))}
            </div>
          </div>
          {detailed && (
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-2 text-[10px] font-bold text-navy-dark">Shortcut Template</p>
              <div className="flex flex-wrap gap-1.5">
                {["CV ATS ID", "CV ATS EN", "Cover Letter", "Portfolio PPTX", "Body Email"].map((t) => (
                  <span key={t} className="rounded-md bg-light px-2 py-1 text-[9px] font-semibold text-navy">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
