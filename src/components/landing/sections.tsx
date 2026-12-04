import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FileText,
  GraduationCap,
  KeyRound,
  Mail,
  MessageSquareText,
  Repeat,
  Rocket,
  School,
  Search,
  Sparkles,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Logo, LogoMark } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button-class";
import { CONTACT } from "@/lib/constants";
import { DashboardMockup } from "./dashboard-mockup";
import { FAQS } from "./faqs";

export { FAQS };

/* ------------------------------------------------------------------ */
/* Potongan visual kecil                                                */
/* ------------------------------------------------------------------ */

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${dark ? "bg-white/10 text-brand-yellow" : "bg-navy text-brand-yellow"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow" /> {children}
    </span>
  );
}

/** Kertas CV mini, dipakai di hero dan bento. */
function CvPaper({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl bg-white p-5 shadow-card ring-1 ring-navy-100 ${className}`} aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-navy-50" />
        <div className="flex-1 space-y-1.5">
          <div className="h-2.5 w-28 rounded bg-navy" />
          <div className="h-2 w-20 rounded bg-navy-100" />
        </div>
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">ATS 92%</span>
      </div>
      <div className="mt-4 space-y-3">
        {["Ringkasan", "Pengalaman", "Skill"].map((t, i) => (
          <div key={t}>
            <p className="text-[10px] font-bold uppercase tracking-wide text-navy">{t}</p>
            <div className="mt-1.5 space-y-1">
              <div className="h-1.5 w-full rounded bg-light" />
              <div className={`h-1.5 rounded bg-light ${i === 1 ? "w-11/12" : "w-4/5"}`} />
              {i === 1 && <div className="h-1.5 w-3/5 rounded bg-light" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const MARQUEE = ["CV ATS", "Cover Letter", "Portfolio PPTX", "100+ Pertanyaan Interview", "STAR Method", "Job Tracker", "Body Email Lamaran", "Career Checklist", "Surat Lamaran Formal"];

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="relative overflow-hidden border-y border-navy-dark/10 bg-brand-yellow py-4" aria-label="Isi produk">
      <div className="flex w-max animate-marquee gap-10 motion-reduce:animate-none">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-lg font-extrabold tracking-tight text-navy-dark">
            {t} <Sparkles className="h-4 w-4" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* B. HERO                                                              */
/* ------------------------------------------------------------------ */
export function Hero() {
  return (
    <section id="beranda" className="relative -mt-[88px] overflow-hidden bg-navy pt-[88px] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,211,42,0.18),transparent_45%),radial-gradient(circle_at_0%_100%,rgba(255,255,255,0.06),transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-14 lg:grid-cols-[1fr_1.1fr] lg:px-8 lg:pb-32 lg:pt-20">
        <div className="animate-fade-up">
          <Eyebrow dark>Upgrade Your Skills, Upgrade Your Career</Eyebrow>
          <h1 className="mt-7 text-[clamp(2.6rem,5.4vw,4.4rem)] font-extrabold leading-[1.02] tracking-[-0.03em]">
            Persiapkan Kariermu,
            <br />
            <span className="text-brand-yellow">Mulai dari Sekarang.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">
            Semua kebutuhan persiapan kerja dalam satu platform. Mulai dari CV ATS, portfolio, cover letter, hingga latihan wawancara kerja untuk membantu kamu lebih percaya diri menghadapi dunia profesional.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={buttonClass("primary", "lg", "!h-14 !rounded-2xl !px-7 text-base")}>
              Mulai Persiapan Karier <ArrowRight className="h-5 w-5" />
            </Link>
            <a href="#materi" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/20 px-7 text-base font-semibold text-white transition hover:bg-white/10">
              Lihat Fitur
            </a>
          </div>
          <ul className="mt-12 flex flex-wrap gap-2.5">
            {[
              [Briefcase, "Career Preparation Tools"],
              [MessageSquareText, "Interview Practice"],
              [FileText, "Professional Templates"],
            ].map(([Icon, label]) => {
              const I = Icon as LucideIcon;
              return (
                <li key={label as string} className="flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/10">
                  <I className="h-4 w-4 text-brand-yellow" /> {label as string}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Komposisi visual: CV miring + dashboard + tiket status */}
        <div className="relative mx-auto w-full max-w-xl animate-fade-up [animation-delay:120ms] lg:max-w-none">
          <CvPaper className="absolute -left-4 -top-8 hidden w-56 -rotate-6 sm:block lg:-left-10" />
          <div className="relative sm:ml-16 sm:mt-10">
            <DashboardMockup />
          </div>
          <div className="absolute -bottom-6 right-2 flex rotate-2 items-center gap-3 rounded-2xl bg-brand-yellow px-4 py-3 text-navy-dark shadow-card sm:-right-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-brand-yellow">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold opacity-70">Kabar baik!</p>
              <p className="text-sm font-extrabold">Lolos ke tahap interview</p>
            </div>
          </div>
        </div>
      </div>
      <Marquee />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* C. PROBLEM & SOLUTION                                                */
/* ------------------------------------------------------------------ */
const PROBLEMS = [
  ["Bingung membuat CV yang ATS-friendly.", "CV udah dibikin rapi, tapi kok nggak pernah lolos screening?"],
  ["Tidak tahu cara menjawab pertanyaan interview.", "Pas ditanya \"ceritakan tentang dirimu\", langsung blank."],
  ["Kesulitan menyusun portfolio profesional.", "Punya banyak proyek, tapi bingung cara nampilinnya."],
  ["Tidak tahu cara menulis cover letter.", "Nulis cover letter rasanya kayak nulis surat cinta yang kaku."],
  ["Tidak punya sistem untuk tracking lamaran kerja.", "Udah apply ke mana aja? Lupa. Kapan interview? Juga lupa."],
];

export function ProblemSolution() {
  return (
    <section className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Kenapa Eduwikan Career</Eyebrow>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">
              Sudah Apply Banyak Lowongan, Tapi Masih Belum Dipanggil Interview?
            </h2>
            <p className="mt-5 max-w-md text-lg text-slate-600">Tenang, kamu nggak sendirian. Ini hal-hal yang paling sering bikin pencari kerja mentok.</p>
          </div>
          <div className="space-y-3">
            {PROBLEMS.map(([title, quote], i) => (
              <div key={title} className="group flex gap-5 rounded-3xl border border-navy-100/80 bg-light/60 p-5 transition hover:border-navy hover:bg-white sm:p-6">
                <span className="text-3xl font-extrabold leading-none text-navy/15 transition group-hover:text-brand-yellow-dark">0{i + 1}</span>
                <div>
                  <p className="text-lg font-bold text-navy-dark">{title}</p>
                  <p className="mt-1 text-slate-500">&ldquo;{quote}&rdquo;</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-14 overflow-hidden rounded-[2rem] bg-navy p-8 text-white sm:p-12">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-yellow/20 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <p className="text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-tight">
              Eduwikan Career hadir untuk membantu kamu mempersiapkan <span className="text-brand-yellow">setiap tahap</span> perjalanan mencari kerja.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {["CV ATS dua bahasa", "100+ pertanyaan interview", "Template portfolio", "Job tracker"].map((s) => (
                <li key={s} className="flex items-center gap-2.5 rounded-2xl bg-white/[0.07] px-4 py-3 text-sm font-semibold ring-1 ring-white/10">
                  <Check className="h-4 w-4 shrink-0 text-brand-yellow" strokeWidth={3} /> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* D. FITUR & ISI PRODUK — bento grid                                   */
/* ------------------------------------------------------------------ */
type Module = { no: string; icon: LucideIcon; title: string; desc: string; items: string[] };

const MODULES: Module[] = [
  { no: "01", icon: FileText, title: "Career Document Kit", desc: "Tinggal edit, langsung kirim. Nggak perlu mulai dari nol.", items: ["CV ATS Bahasa Indonesia", "CV ATS Bahasa Inggris", "CV ATS Magang", "Cover Letter Bahasa Indonesia dan Inggris", "Body Email Lamaran Kerja", "Surat Lamaran Kerja Formal", "Template Portfolio PPTX"] },
  { no: "02", icon: MessageSquareText, title: "Interview Preparation", desc: "Biar nggak blank pas ditanya HR atau user.", items: ["100+ Pertanyaan dan Jawaban Wawancara Kerja", "HR Interview Questions", "User Interview Questions", "Behavioral Interview", "STAR Method", "Tips menghadapi pertanyaan sulit", "Checklist sebelum dan sesudah interview"] },
  { no: "03", icon: ClipboardList, title: "Career Management Tools", desc: "Biar proses cari kerjamu rapi dan nggak ada yang kelewat.", items: ["Job Application Tracker", "Job Interview Tracker", "To Do List Keterima Kerja", "Company Research Checklist", "Career Preparation Checklist"] },
  { no: "04", icon: GraduationCap, title: "Career Development", desc: "Bekal praktis sebelum dan sesudah kamu keterima kerja.", items: ["Panduan membuat CV profesional", "Panduan membuat portfolio", "Panduan menghadapi interview", "Tips komunikasi profesional", "Persiapan memasuki dunia kerja"] },
];

function ModuleHead({ m, dark = false }: { m: Module; dark?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? "bg-brand-yellow text-navy-dark" : "bg-navy text-brand-yellow"}`}>
          <m.icon className="h-6 w-6" />
        </span>
        <h3 className={`mt-5 text-2xl font-extrabold tracking-tight ${dark ? "text-white" : "text-navy-dark"}`}>{m.title}</h3>
        <p className={`mt-1.5 ${dark ? "text-white/70" : "text-slate-500"}`}>{m.desc}</p>
      </div>
      <span className={`text-sm font-extrabold ${dark ? "text-white/30" : "text-navy/25"}`}>{m.no}</span>
    </div>
  );
}

function ModuleList({ items, dark = false, cols = false }: { items: string[]; dark?: boolean; cols?: boolean }) {
  return (
    <ul className={`mt-6 grid gap-2 ${cols ? "sm:grid-cols-2" : ""}`}>
      {items.map((i) => (
        <li key={i} className={`flex items-start gap-2.5 text-[15px] ${dark ? "text-white/85" : "text-slate-700"}`}>
          <CheckCircle2 className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${dark ? "text-brand-yellow" : "text-navy"}`} /> {i}
        </li>
      ))}
    </ul>
  );
}

function LearnMore({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/register" className={`mt-7 inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-sm font-bold transition ${dark ? "bg-white text-navy hover:bg-brand-yellow" : "bg-navy text-white hover:bg-navy-dark"}`}>
      Pelajari Selengkapnya <ArrowUpRight className="h-4 w-4" />
    </Link>
  );
}

export function Features() {
  const [doc, interview, tools, dev] = MODULES;
  return (
    <section id="materi" className="bg-light py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>Fitur dan Isi Produk</Eyebrow>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Semua yang Kamu Butuhin Biar Siap Kerja</h2>
          </div>
          <p className="max-w-sm text-lg text-slate-600">Ada 4 modul yang saling nyambung, mulai dari nyiapin CV sampai mantau lamaran yang udah kamu kirim.</p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-6">
          {/* 01 — besar */}
          <article className="relative flex flex-col overflow-hidden rounded-[2rem] bg-white p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-4 lg:row-span-2">
            <ModuleHead m={doc} />
            <div className="grid flex-1 gap-8 md:grid-cols-[1fr_auto]">
              <div className="flex flex-col">
                <ModuleList items={doc.items} />
                <LearnMore />
              </div>
              <div className="relative hidden w-60 md:block">
                <CvPaper className="absolute right-6 top-10 w-52 rotate-6 opacity-60" />
                <CvPaper className="absolute right-0 top-2 w-52 -rotate-3" />
              </div>
            </div>
          </article>

          {/* stat tiles */}
          <div className="flex flex-col justify-between rounded-[2rem] bg-brand-yellow p-7 lg:col-span-2">
            <p className="text-sm font-bold text-navy-dark/70">Pertanyaan interview</p>
            <p className="mt-6 text-7xl font-extrabold leading-none tracking-tight text-navy-dark">100+</p>
            <p className="mt-3 font-semibold text-navy-dark">lengkap sama contoh jawaban dan tipsnya</p>
          </div>
          <div className="grid grid-cols-2 gap-5 lg:col-span-2">
            <div className="rounded-[2rem] bg-navy p-6 text-white">
              <p className="text-5xl font-extrabold text-brand-yellow">2</p>
              <p className="mt-2 text-sm font-semibold text-white/80">bahasa: Indonesia &amp; Inggris</p>
            </div>
            <div className="rounded-[2rem] bg-white p-6 ring-1 ring-navy-100">
              <p className="text-5xl font-extrabold text-navy">7+</p>
              <p className="mt-2 text-sm font-semibold text-slate-600">template siap edit</p>
            </div>
          </div>

          {/* 02 — navy */}
          <article className="flex flex-col rounded-[2rem] bg-navy p-7 sm:p-9 lg:col-span-3">
            <ModuleHead m={interview} dark />
            <div className="mt-6 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
              <p className="text-xs font-bold text-brand-yellow">HR Interview · #1</p>
              <p className="mt-1 font-semibold text-white">&ldquo;Ceritakan tentang diri Anda.&rdquo;</p>
              <div className="mt-3 flex gap-1.5">
                {["S", "T", "A", "R"].map((k) => (
                  <span key={k} className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-yellow text-xs font-extrabold text-navy-dark">
                    {k}
                  </span>
                ))}
              </div>
            </div>
            <ModuleList items={interview.items} dark />
            <LearnMore dark />
          </article>

          {/* 03 — dengan mini status */}
          <article className="flex flex-col rounded-[2rem] bg-white p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-3">
            <ModuleHead m={tools} />
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                ["Applied", "bg-sky-50 text-sky-700"],
                ["Under Review", "bg-yellow-50 text-[#8a6a00]"],
                ["Interview", "bg-violet-50 text-violet-700"],
                ["Accepted", "bg-emerald-50 text-emerald-700"],
              ].map(([l, c]) => (
                <span key={l} className={`rounded-full px-3 py-1 text-xs font-bold ${c}`}>
                  {l}
                </span>
              ))}
            </div>
            <ModuleList items={tools.items} />
            <LearnMore />
          </article>

          {/* 04 — lebar penuh */}
          <article className="grid gap-6 rounded-[2rem] bg-white p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div className="flex flex-col">
              <ModuleHead m={dev} />
              <LearnMore />
            </div>
            <ModuleList items={dev.items} cols />
          </article>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* E. PREVIEW APLIKASI                                                  */
/* ------------------------------------------------------------------ */
const CALLOUTS: [LucideIcon, string][] = [
  [Rocket, "Progress persiapan kerja"],
  [Briefcase, "Total lamaran kerja"],
  [CalendarClock, "Jadwal interview"],
  [ClipboardList, "Checklist persiapan"],
  [GraduationCap, "Materi yang sudah dipelajari"],
  [FileText, "Shortcut menuju template"],
];

export function AppPreview() {
  return (
    <section id="fitur" className="relative overflow-hidden bg-navy-dark py-24 text-white lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-yellow/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow dark>Preview Aplikasi</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            Bukan Sekadar Template, Ini <span className="text-brand-yellow">Career Preparation Workspace</span> Kamu.
          </h2>
        </div>
        <div className="relative mx-auto mt-16 max-w-4xl">
          <DashboardMockup detailed />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:absolute lg:inset-0 lg:mt-0 lg:block">
            {CALLOUTS.map(([Icon, label], i) => {
              const pos = ["lg:-left-44 lg:top-6", "lg:-left-48 lg:top-1/2", "lg:-left-40 lg:bottom-6", "lg:-right-44 lg:top-6", "lg:-right-52 lg:top-1/2", "lg:-right-44 lg:bottom-6"][i];
              return (
                <li key={label} className={`flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-navy-dark shadow-card lg:absolute ${pos}`}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-yellow">
                    <Icon className="h-4 w-4" />
                  </span>
                  {label}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* F. HOW IT WORKS                                                      */
/* ------------------------------------------------------------------ */
export function HowItWorks() {
  const steps = [
    { icon: UserPlus, title: "Daftar Akun", desc: "Buat akun Eduwikan Career." },
    { icon: KeyRound, title: "Aktivasi Akses", desc: "Masuk menggunakan akun yang sudah mendapatkan akses produk." },
    { icon: GraduationCap, title: "Mulai Belajar", desc: "Akses seluruh materi dan template." },
    { icon: Rocket, title: "Siap Menghadapi Dunia Kerja", desc: "Gunakan tools untuk mempersiapkan kariermu." },
  ];
  return (
    <section id="cara-kerja" className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>How It Works</Eyebrow>
        <h2 className="mt-5 max-w-2xl text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Cuma 4 Langkah, Kamu Siap Kerja</h2>
        <ol className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-navy-100 lg:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className={`relative flex h-14 w-14 items-center justify-center rounded-2xl ${i === 3 ? "bg-brand-yellow text-navy-dark" : "bg-navy text-brand-yellow"} ring-8 ring-white`}>
                <s.icon className="h-6 w-6" />
              </span>
              <p className="mt-6 text-sm font-extrabold text-navy/40">Langkah {i + 1}</p>
              <h3 className="mt-1 text-xl font-extrabold text-navy-dark">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-500">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* G. TARGET AUDIENCE + TENTANG                                         */
/* ------------------------------------------------------------------ */
export function Audience() {
  const audience: [LucideIcon, string][] = [
    [School, "Mahasiswa"],
    [GraduationCap, "Fresh Graduate"],
    [Search, "Job Seekers"],
    [Repeat, "Career Switchers"],
    [Users, "Internship Applicants"],
  ];
  return (
    <section id="tentang" className="bg-light py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <div>
          <Eyebrow>Tentang Kami</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Cocok Buat Kamu yang Lagi Siap-Siap Masuk Dunia Kerja</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
            Eduwikan itu tempat belajar buat anak muda Indonesia yang mau upgrade skill dan siap bersaing di dunia kerja. Di Eduwikan Career, semua yang kamu butuhin buat persiapan kerja udah kami kumpulin jadi satu.
          </p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {audience.map(([Icon, label], i) => (
            <li
              key={label}
              className={`flex items-center gap-3 rounded-full px-6 py-4 text-lg font-extrabold tracking-tight sm:text-xl ${
                i === 1 ? "bg-navy text-white" : i === 3 ? "bg-brand-yellow text-navy-dark" : "bg-white text-navy-dark ring-1 ring-navy-100"
              }`}
            >
              <Icon className={`h-6 w-6 ${i === 1 ? "text-brand-yellow" : ""}`} /> {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* H. FAQ                                                               */
/* ------------------------------------------------------------------ */
export function Faq() {
  return (
    <section id="faq" className="bg-white py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Masih Ada yang Bikin Penasaran?</h2>
          <div className="mt-8 rounded-3xl bg-light p-6">
            <p className="font-bold text-navy-dark">Pertanyaanmu belum kejawab?</p>
            <p className="mt-1 text-sm text-slate-500">Kirim aja ke kami, nanti dibalas secepatnya.</p>
            <a href={`mailto:${CONTACT.email}`} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-navy hover:underline">
              <Mail className="h-4 w-4" /> {CONTACT.email}
            </a>
          </div>
        </div>
        <div className="divide-y divide-navy-100 border-y border-navy-100">
          {FAQS.map(([q, a]) => (
            <details key={q} className="group py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold text-navy-dark [&::-webkit-details-marker]:hidden">
                {q}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-light text-navy transition group-open:rotate-180 group-open:bg-brand-yellow">
                  <ChevronDown className="h-5 w-5" />
                </span>
              </summary>
              <p className="pb-5 pr-12 text-[16px] leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* I. FINAL CTA                                                         */
/* ------------------------------------------------------------------ */
export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-brand-yellow px-5 py-24 lg:px-8 lg:py-32">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border-[48px] border-navy/[0.06]" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border-[48px] border-navy/[0.06]" />
      <div className="relative mx-auto max-w-5xl text-center">
        <LogoMark className="mx-auto h-20 w-20" />
        <h2 className="mt-8 text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-navy-dark">Your Future Career Starts with Preparation.</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg font-medium text-navy-dark/75">Jangan tunggu sampai kesempatan datang. Persiapkan dirimu mulai hari ini bersama Eduwikan Career.</p>
        <Link href="/register" className="mt-10 inline-flex h-14 items-center gap-2 rounded-2xl bg-navy px-8 text-base font-bold text-white shadow-card transition hover:bg-navy-dark">
          Mulai Persiapan Sekarang <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FOOTER                                                               */
/* ------------------------------------------------------------------ */
export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-dark text-white/70">
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Upgrade Your Skills, Upgrade Your Career. Teman persiapan kariermu, dari bikin CV sampai keterima kerja.</p>
        </div>
        <div>
          <p className="text-sm font-bold text-white">Navigasi</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["#beranda", "Beranda"],
              ["#fitur", "Fitur"],
              ["#materi", "Materi"],
              ["#tentang", "Tentang Kami"],
              ["#faq", "FAQ"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="hover:text-brand-yellow">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold text-white">Kontak</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-brand-yellow">
                <Mail className="h-4 w-4" /> {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-yellow">
                <InstagramIcon /> {CONTACT.instagramHandle}
              </a>
            </li>
            <li className="pt-2">
              <Link href="/login" className="hover:text-brand-yellow">
                Login Member
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="pointer-events-none select-none px-5 text-center text-[clamp(4rem,17vw,15rem)] font-extrabold leading-[0.8] tracking-[-0.05em] text-white/[0.04]" aria-hidden="true">
        EDUWIKAN
      </p>
      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs lg:px-8">© {new Date().getFullYear()} Eduwikan Career. All rights reserved.</p>
      </div>
    </footer>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}
