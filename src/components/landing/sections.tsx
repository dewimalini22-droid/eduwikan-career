import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarClock,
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
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button-class";
import { CONTACT } from "@/lib/constants";
import { DashboardMockup } from "./dashboard-mockup";

function SectionHeading({ eyebrow, title, description, center = true }: { eyebrow: string; title: string; description?: string; center?: boolean }) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-navy/60">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy-dark sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-slate-600">{description}</p>}
    </div>
  );
}

/* B. HERO */
export function Hero() {
  return (
    <section id="beranda" className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-light to-white" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white px-3 py-1 text-xs font-semibold text-navy shadow-soft">
            <Sparkles className="h-3.5 w-3.5 text-brand-yellow-dark" /> Upgrade Your Skills, Upgrade Your Career
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-dark sm:text-5xl lg:text-[3.4rem]">
            Persiapkan Kariermu, <span className="relative whitespace-nowrap text-navy">
              <span className="relative z-10">Mulai dari Sekarang.</span>
              <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded bg-brand-yellow/70" />
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Semua kebutuhan persiapan kerja dalam satu platform. Mulai dari CV ATS, portfolio, cover letter, hingga latihan wawancara kerja untuk membantu kamu lebih percaya diri menghadapi dunia profesional.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className={buttonClass("primary", "lg")}>
              Mulai Persiapan Karier <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#materi" className={buttonClass("outline", "lg")}>
              Lihat Fitur
            </a>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              [Briefcase, "Career Preparation Tools"],
              [MessageSquareText, "Interview Practice"],
              [FileText, "Professional Templates"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof FileText;
              return (
                <li key={label as string} className="flex items-center gap-2.5 text-sm font-semibold text-navy-dark">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-brand-yellow">
                    <I className="h-4 w-4" />
                  </span>
                  {label as string}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="absolute -right-6 -top-6 hidden h-40 w-40 rounded-full bg-brand-yellow/30 blur-3xl lg:block" />
          <DashboardMockup />
          <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-navy-100 bg-white px-4 py-3 shadow-card sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <BadgeCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs text-slate-500">Status lamaran</p>
              <p className="text-sm font-bold text-navy-dark">Lolos ke tahap interview</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* C. PROBLEM & SOLUTION */
const PROBLEMS = [
  "Bingung membuat CV yang ATS-friendly.",
  "Tidak tahu cara menjawab pertanyaan interview.",
  "Kesulitan menyusun portfolio profesional.",
  "Tidak tahu cara menulis cover letter.",
  "Tidak punya sistem untuk tracking lamaran kerja.",
];

export function ProblemSolution() {
  return (
    <section className="bg-light py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="Kenapa Eduwikan Career" title="Sudah Apply Banyak Lowongan, Tapi Masih Belum Dipanggil Interview?" />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-navy-100/70 bg-white p-7 shadow-soft">
            <p className="text-sm font-bold text-slate-500">Masalah yang sering dialami job seekers</p>
            <ul className="mt-5 space-y-3.5">
              {PROBLEMS.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] text-navy-dark">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-navy p-7 text-white shadow-card">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-yellow/20 blur-2xl" />
            <p className="text-sm font-bold text-brand-yellow">Solusinya</p>
            <p className="mt-4 text-2xl font-bold leading-snug">
              Eduwikan Career hadir untuk membantu kamu mempersiapkan setiap tahap perjalanan mencari kerja.
            </p>
            <ul className="mt-6 space-y-3 text-[15px] text-white/85">
              {[
                "Template CV ATS siap edit, dua bahasa",
                "100+ pertanyaan interview lengkap dengan contoh jawaban",
                "Template portfolio dan cover letter profesional",
                "Job tracker untuk memantau setiap lamaran",
              ].map((s) => (
                <li key={s} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-yellow" /> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* D. FITUR & ISI PRODUK */
const FEATURES = [
  {
    no: "01",
    icon: FileText,
    title: "Career Document Kit",
    desc: "Dokumen lamaran profesional yang siap kamu edit dan kirim.",
    items: ["CV ATS Bahasa Indonesia", "CV ATS Bahasa Inggris", "CV ATS Magang", "Cover Letter Bahasa Indonesia dan Inggris", "Body Email Lamaran Kerja", "Surat Lamaran Kerja Formal", "Template Portfolio PPTX"],
  },
  {
    no: "02",
    icon: MessageSquareText,
    title: "Interview Preparation",
    desc: "Latihan menjawab pertanyaan interview dengan percaya diri.",
    items: ["100+ Pertanyaan dan Jawaban Wawancara Kerja", "HR Interview Questions", "User Interview Questions", "Behavioral Interview", "STAR Method", "Tips menghadapi pertanyaan sulit", "Checklist sebelum dan sesudah interview"],
  },
  {
    no: "03",
    icon: ClipboardList,
    title: "Career Management Tools",
    desc: "Sistem rapi untuk memantau proses mencari kerja.",
    items: ["Job Application Tracker", "Job Interview Tracker", "To Do List Keterima Kerja", "Company Research Checklist", "Career Preparation Checklist"],
  },
  {
    no: "04",
    icon: GraduationCap,
    title: "Career Development",
    desc: "Panduan praktis untuk siap memasuki dunia kerja.",
    items: ["Panduan membuat CV profesional", "Panduan membuat portfolio", "Panduan menghadapi interview", "Tips komunikasi profesional", "Persiapan memasuki dunia kerja"],
  },
];

export function Features() {
  return (
    <section id="materi" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Fitur dan Isi Produk"
          title="Semua yang Kamu Butuhkan untuk Siap Kerja"
          description="Empat modul utama yang saling melengkapi, dari menyiapkan dokumen sampai mengelola proses lamaran."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {FEATURES.map((f) => (
            <article key={f.no} className="group flex flex-col rounded-2xl border border-navy-100/70 bg-white p-7 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-brand-yellow">
                  <f.icon className="h-6 w-6" />
                </span>
                <span className="text-3xl font-extrabold text-navy-50">{f.no}</span>
              </div>
              <h3 className="mt-5 text-xl font-bold text-navy-dark">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{f.desc}</p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {f.items.map((i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-navy" /> {i}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy transition group-hover:gap-2.5">
                Pelajari Selengkapnya <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* E. PREVIEW APLIKASI */
export function AppPreview() {
  return (
    <section id="fitur" className="bg-light py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1fr_1.15fr] lg:px-8">
        <div>
          <SectionHeading center={false} eyebrow="Preview Aplikasi" title="Bukan Sekadar Template, Ini Career Preparation Workspace Kamu." />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              [Rocket, "Progress persiapan kerja"],
              [Briefcase, "Total lamaran kerja"],
              [CalendarClock, "Jadwal interview"],
              [ClipboardList, "Checklist persiapan"],
              [GraduationCap, "Materi yang sudah dipelajari"],
              [FileText, "Shortcut menuju template"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof FileText;
              return (
                <li key={label as string} className="flex items-center gap-3 rounded-xl bg-white p-3.5 text-sm font-semibold text-navy-dark shadow-soft">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-50 text-navy">
                    <I className="h-4.5 w-4.5" />
                  </span>
                  {label as string}
                </li>
              );
            })}
          </ul>
        </div>
        <DashboardMockup detailed />
      </div>
    </section>
  );
}

/* F. HOW IT WORKS */
export function HowItWorks() {
  const steps = [
    { icon: UserPlus, title: "Daftar Akun", desc: "Buat akun Eduwikan Career." },
    { icon: KeyRound, title: "Aktivasi Akses", desc: "Masuk menggunakan akun yang sudah mendapatkan akses produk." },
    { icon: GraduationCap, title: "Mulai Belajar", desc: "Akses seluruh materi dan template." },
    { icon: Rocket, title: "Siap Menghadapi Dunia Kerja", desc: "Gunakan tools untuk mempersiapkan kariermu." },
  ];
  return (
    <section id="cara-kerja" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="How It Works" title="Empat Langkah Menuju Siap Kerja" />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-navy-100/70 bg-white p-6 shadow-soft">
              <span className="absolute right-5 top-5 text-sm font-extrabold text-navy-100">0{i + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-yellow text-navy-dark">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-bold text-navy-dark">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{s.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* G. TARGET AUDIENCE + TENTANG */
export function Audience() {
  const audience = [
    { icon: School, label: "Mahasiswa" },
    { icon: GraduationCap, label: "Fresh Graduate" },
    { icon: Search, label: "Job Seekers" },
    { icon: Repeat, label: "Career Switchers" },
    { icon: Users, label: "Internship Applicants" },
  ];
  return (
    <section id="tentang" className="bg-light py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="Tentang Kami"
          title="Dibuat untuk Kamu yang Sedang Menyiapkan Karier"
          description="Eduwikan adalah platform edukasi yang membantu generasi muda Indonesia meningkatkan skill dan siap bersaing di dunia kerja. Eduwikan Career merangkum semua kebutuhan persiapan kerja dalam satu tempat."
        />
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {audience.map((a) => (
            <li key={a.label} className="flex flex-col items-center gap-3 rounded-2xl border border-navy-100/70 bg-white p-6 text-center shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy">
                <a.icon className="h-6 w-6" />
              </span>
              <span className="text-sm font-bold text-navy-dark">{a.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* H. FAQ */
export const FAQS = [
  ["Apa itu Eduwikan Career?", "Eduwikan Career adalah platform digital persiapan karier yang berisi template dokumen lamaran, materi interview, dan tools untuk mengelola proses mencari kerja, semuanya dalam satu akun member."],
  ["Apa saja yang akan didapatkan?", "Kamu mendapatkan Career Document Kit (CV ATS, cover letter, surat lamaran, body email, template portfolio), 100+ pertanyaan interview beserta contoh jawaban, STAR Method Guide, Job Application Tracker, checklist persiapan karier, dan panduan pengembangan karier."],
  ["Apakah template bisa diedit?", "Bisa. Template tersedia dalam format DOCX, PPTX, PDF, atau link Google Docs sehingga mudah kamu sesuaikan dengan data dirimu."],
  ["Apakah tersedia dalam Bahasa Indonesia dan Inggris?", "Ya. CV ATS, cover letter, dan body email tersedia dalam Bahasa Indonesia dan Bahasa Inggris."],
  ["Bagaimana cara login?", "Daftar akun di halaman Register, verifikasi email kamu, lalu login dengan email dan password. Setelah akses produk kamu diaktifkan, seluruh materi bisa langsung dibuka."],
  ["Apakah bisa diakses melalui HP?", "Bisa. Eduwikan Career dirancang responsif sehingga nyaman dibuka di HP, tablet, maupun laptop."],
  ["Bagaimana jika lupa password?", "Klik \"Lupa password\" di halaman login, masukkan email kamu, lalu ikuti link reset password yang kami kirim ke email."],
  ["Apakah akses bisa digunakan selamanya?", "Akses berlaku sesuai paket yang kamu dapatkan. Status dan masa berlaku akses bisa kamu lihat kapan saja di menu My Account."],
];

export function Faq() {
  return (
    <section id="faq" className="bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-5 lg:px-8">
        <SectionHeading eyebrow="FAQ" title="Pertanyaan yang Sering Ditanyakan" />
        <div className="mt-12 space-y-3">
          {FAQS.map(([q, a]) => (
            <details key={q} className="group rounded-2xl border border-navy-100/70 bg-white px-6 py-1 shadow-soft open:bg-light/50">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy-dark [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown className="h-5 w-5 shrink-0 text-navy transition group-open:rotate-180" />
              </summary>
              <p className="pb-5 text-[15px] leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* I. FINAL CTA */
export function FinalCta() {
  return (
    <section className="bg-white px-5 pb-20 lg:px-8 lg:pb-28">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-navy px-6 py-16 text-center shadow-card sm:px-12">
        <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-brand-yellow/15 blur-2xl" />
        <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
          Your Future Career Starts with <span className="text-brand-yellow">Preparation.</span>
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-white/75">
          Jangan tunggu sampai kesempatan datang. Persiapkan dirimu mulai hari ini bersama Eduwikan Career.
        </p>
        <Link href="/register" className={buttonClass("primary", "lg", "relative mt-8")}>
          Mulai Persiapan Sekarang <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

/* FOOTER */
export function Footer() {
  return (
    <footer className="bg-navy-dark text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Upgrade Your Skills, Upgrade Your Career. Platform persiapan karier untuk mahasiswa, fresh graduate, dan job seekers Indonesia.</p>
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
      <div className="border-t border-white/10">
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
