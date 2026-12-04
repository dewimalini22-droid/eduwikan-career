import { CalendarClock, MessagesSquare, Users, Video } from "lucide-react";
import { CONTACT } from "@/lib/constants";

export const metadata = { title: "Kelas Interaktif" };

const PREVIEW = [
  { icon: Video, title: "Kelas live bareng mentor", desc: "Belajar Excel, akuntansi, dan persiapan karier langsung lewat Zoom." },
  { icon: MessagesSquare, title: "Tanya jawab langsung", desc: "Bingung? Tanya pas kelas, langsung dijawab." },
  { icon: Users, title: "Belajar bareng teman", desc: "Kelas kecil biar lebih fokus dan nggak sungkan nanya." },
];

export default function KelasInteraktifPage() {
  return (
    <div className="animate-fade-up">
      <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center text-white shadow-card sm:px-10 sm:py-16">
        <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-brand-yellow/15 blur-3xl" />
        <div className="absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-brand-yellow/10 blur-3xl" />
        <span className="relative inline-flex items-center gap-2 rounded-full bg-brand-yellow px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-navy">
          <CalendarClock className="h-4 w-4" /> Coming Soon
        </span>
        <h1 className="relative mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Kelas Interaktif</h1>
        <p className="relative mx-auto mt-3 max-w-lg text-sm text-white/70 sm:text-base">
          Lagi kami siapin nih! Nanti kamu bisa ikut kelas live bareng mentor Eduwikan. Pantau terus ya, info jadwalnya bakal kami umumin.
        </p>
        <a
          href={CONTACT.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Follow {CONTACT.instagramHandle} biar nggak ketinggalan
        </a>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {PREVIEW.map((p) => (
          <div key={p.title} className="rounded-2xl border border-navy-100/70 bg-white p-5 shadow-soft">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-light text-navy">
              <p.icon className="h-5 w-5" />
            </span>
            <p className="mt-4 font-bold text-navy-dark">{p.title}</p>
            <p className="mt-1 text-sm text-slate-500">{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
