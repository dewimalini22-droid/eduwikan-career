import { Briefcase, Calculator, CheckCircle2, FileText, HandCoins, LayoutDashboard, Lock, Play, Sheet, Video } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";

/** Mockup visual dashboard (ilustrasi statis untuk landing page): semua produk dalam 1 aplikasi. */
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
            [LayoutDashboard, "Beranda", true],
            [Sheet, "Excel"],
            [Calculator, "Accounting"],
            [Briefcase, "Career"],
            [Video, "Kelas Interaktif", false, true],
            [HandCoins, "Affiliate"],
          ].map(([Icon, label, active, soon]) => {
            const I = Icon as typeof FileText;
            return (
              <div key={label as string} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${active ? "bg-white/10 font-semibold text-white" : ""}`}>
                <I className={`h-3.5 w-3.5 ${active ? "text-brand-yellow" : ""}`} /> <span className="flex-1">{label as string}</span>
                {soon && <span className="rounded bg-brand-yellow px-1 text-[7px] font-extrabold text-navy">SOON</span>}
              </div>
            );
          })}
        </aside>
        <div className="flex-1 space-y-3 bg-white p-4">
          <div>
            <p className="text-[10px] text-slate-400">Welcome back,</p>
            <p className="text-sm font-bold text-navy-dark">Nadia Putri 👋</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              [Sheet, "Excel", 64, false],
              [Calculator, "Accounting", 0, true],
              [Briefcase, "Career", 72, false],
            ].map(([Icon, label, pct, locked]) => {
              const I = Icon as typeof FileText;
              return (
                <div key={label as string} className={`rounded-xl p-2.5 ${locked ? "border border-dashed border-navy-100 bg-light" : "bg-navy text-white"}`}>
                  <div className="flex items-center justify-between">
                    <I className={`h-3.5 w-3.5 ${locked ? "text-slate-400" : "text-brand-yellow"}`} />
                    {locked ? <Lock className="h-3 w-3 text-slate-400" /> : <span className="text-[10px] font-bold text-brand-yellow">{pct as number}%</span>}
                  </div>
                  <p className={`mt-1.5 text-[11px] font-bold ${locked ? "text-slate-500" : ""}`}>{label as string}</p>
                  {locked ? (
                    <p className="mt-1 text-[9px] font-semibold text-navy">Beli buat buka</p>
                  ) : (
                    <div className="mt-1.5 h-1.5 rounded-full bg-white/15">
                      <div className="h-1.5 rounded-full bg-brand-yellow" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-1.5 text-[10px] font-bold text-navy-dark">Lanjut Belajar</p>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-12 items-center justify-center rounded-md bg-navy">
                  <Play className="h-3 w-3 fill-brand-yellow text-brand-yellow" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold text-navy-dark">Video 3: IF dan Logika</p>
                  <p className="text-[9px] text-slate-400">Video Excel Rumus dari 0</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-1.5 text-[10px] font-bold text-navy-dark">Checklist Karier</p>
              {["CV ATS final", "Riset perusahaan", "Latihan STAR"].map((c, i) => (
                <div key={c} className="flex items-center gap-1.5 py-0.5 text-[10px] text-slate-600">
                  <CheckCircle2 className={`h-3 w-3 ${i < 2 ? "text-emerald-500" : "text-slate-300"}`} /> {c}
                </div>
              ))}
            </div>
          </div>
          {detailed && (
            <div className="rounded-xl border border-navy-100/70 p-2.5">
              <p className="mb-2 text-[10px] font-bold text-navy-dark">Template Favorit</p>
              <div className="flex flex-wrap gap-1.5">
                {["Template Admin", "Laporan Laba Rugi", "Arus Kas UMKM", "CV ATS ID", "Portfolio PPTX"].map((t) => (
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
