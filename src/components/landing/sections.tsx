import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  GraduationCap,
  HandCoins,
  KeyRound,
  Mail,
  MessageSquareText,
  Play,
  Repeat,
  Rocket,
  School,
  Search,
  Sheet,
  ShoppingBag,
  Sparkles,
  Store,
  UserPlus,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Logo, LogoMark } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button-class";
import { CONTACT, PRODUCT_META, PRODUCT_ORDER, formatRupiah } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { DashboardMockup } from "./dashboard-mockup";
import { FAQS } from "./faqs";
import { LearningPathTabs } from "./learning-path";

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

const MARQUEE = ["Excel dari 0", "VLOOKUP & Pivot", "Dashboard Excel", "Template Laporan Keuangan", "Jurnal Otomatis", "CV ATS", "Cover Letter", "100+ Pertanyaan Interview", "Job Tracker", "Arus Kas UMKM"];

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
            Skill Naik,
            <br />
            <span className="text-brand-yellow">Karier Ikut Naik.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75">
            Belajar Excel dari nol, akuntansi dan template laporan keuangan, sampai persiapan CV dan interview. Semuanya ada di 1 aplikasi, pakai bahasa santai, dan aksesnya buat kamu selamanya.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#produk" className={buttonClass("primary", "lg", "!h-14 !rounded-2xl !px-7 text-base")}>
              Lihat 3 Produknya <ArrowRight className="h-5 w-5" />
            </a>
            <a href="#materi" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border border-white/20 px-7 text-base font-semibold text-white transition hover:bg-white/10">
              Lihat Isi Aplikasi
            </a>
          </div>
          <ul className="mt-12 flex flex-wrap gap-2.5">
            {[
              [Sheet, "Excel"],
              [Calculator, "Accounting"],
              [Briefcase, "Career"],
              [Video, "Kelas Interaktif (soon)"],
              [HandCoins, "Affiliate"],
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
              <p className="text-xs font-semibold opacity-70">Progress naik!</p>
              <p className="text-sm font-extrabold">Modul VLOOKUP selesai</p>
            </div>
          </div>
        </div>
      </div>
      <Marquee />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* PRODUK — 3 kartu, harga dari tabel products                          */
/* ------------------------------------------------------------------ */
const PRODUCT_ICON = { excel: Sheet, accounting: Calculator, career: Briefcase } as const;
const FALLBACK_NAME = { excel: "Excel & Template Admin", accounting: "Accounting & Template Laporan Keuangan", career: "Berkas Lengkap Career" } as const;
const FALLBACK_TAG = { excel: "Dari nol sampai pede ngolah data.", accounting: "Laporan keuangan rapi tanpa ribet.", career: "Siap lamar kerja, siap interview." } as const;

export function Products({ products = [] }: { products?: Product[] }) {
  return (
    <section id="produk" className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>Produk Eduwikan</Eyebrow>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Pilih yang Kamu Butuhin Sekarang</h2>
          </div>
          <p className="max-w-sm text-lg text-slate-600">Beli satu-satu sesuai kebutuhan. Semua bisa diakses dari satu akun, dan produk yang udah dibayar langsung kebuka.</p>
        </div>
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {PRODUCT_ORDER.map((slug, i) => {
            const p = products.find((x) => x.slug === slug);
            const meta = PRODUCT_META[slug];
            const Icon = PRODUCT_ICON[slug];
            const featured = i === 0;
            const priced = !!p && p.price > 0;
            return (
              <article
                key={slug}
                className={`relative flex flex-col overflow-hidden rounded-[2rem] p-7 sm:p-9 ${featured ? "bg-navy text-white" : slug === "career" ? "bg-brand-yellow text-navy-dark" : "bg-light text-navy-dark ring-1 ring-navy-100"}`}
              >
                {featured && <span className="absolute right-6 top-6 rounded-full bg-brand-yellow px-3 py-1 text-xs font-extrabold text-navy-dark">Paling laris</span>}
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${featured ? "bg-brand-yellow text-navy-dark" : "bg-navy text-brand-yellow"}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <p className={`mt-6 text-sm font-bold ${featured ? "text-brand-yellow" : "text-navy/60"}`}>Eduwikan {meta.short}</p>
                <h3 className="mt-1 text-2xl font-extrabold tracking-tight">{p?.name ?? FALLBACK_NAME[slug]}</h3>
                <p className={`mt-2 ${featured ? "text-white/70" : "text-navy-dark/70"}`}>{p?.tagline ?? FALLBACK_TAG[slug]}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {meta.points.map((pt) => (
                    <li key={pt} className={`flex items-start gap-2.5 text-[15px] ${featured ? "text-white/85" : "text-navy-dark/85"}`}>
                      <CheckCircle2 className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${featured ? "text-brand-yellow" : "text-navy"}`} /> {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  {priced ? (
                    <p className="text-3xl font-extrabold tracking-tight">
                      {formatRupiah(p!.price)}
                      <span className={`ml-1.5 text-sm font-semibold ${featured ? "text-white/50" : "text-navy-dark/50"}`}>{p!.access_days ? `/ ${p!.access_days} hari` : "sekali bayar"}</span>
                    </p>
                  ) : (
                    <p className={`text-sm font-semibold ${featured ? "text-white/60" : "text-navy-dark/60"}`}>Sekali bayar, akses selamanya</p>
                  )}
                  <Link
                    href="/dashboard/produk"
                    className={`mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-bold transition ${featured ? "bg-brand-yellow text-navy-dark hover:bg-white" : "bg-navy text-white hover:bg-navy-dark"}`}
                  >
                    <ShoppingBag className="h-4 w-4" /> Mulai Sekarang
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">Bayar pakai QRIS, transfer bank (Virtual Account), e-wallet, atau minimarket. Diproses aman lewat Xendit.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* C. PROBLEM & SOLUTION                                                */
/* ------------------------------------------------------------------ */
const PROBLEMS = [
  ["Kerjaan Excel masih manual dan lama.", "Rekap data seharian, padahal harusnya bisa 10 menit pakai rumus."],
  ["Nggak paham VLOOKUP, Pivot, dan rumus lainnya.", "Tiap ada tes Excel pas interview, langsung deg-degan."],
  ["Keuangan usaha campur aduk sama uang pribadi.", "Jualan rame, tapi pas dicek kok nggak ada untungnya?"],
  ["CV nggak pernah lolos screening.", "Udah apply puluhan lowongan, yang manggil interview nol."],
  ["Blank pas ditanya HR atau user.", "Pas ditanya \"ceritakan tentang dirimu\", langsung bingung mulai dari mana."],
];

export function ProblemSolution() {
  return (
    <section className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Eyebrow>Kenapa Eduwikan</Eyebrow>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">
              Skill Kerja Masih Kurang, Tapi Bingung Mulai Belajar dari Mana?
            </h2>
            <p className="mt-5 max-w-md text-lg text-slate-600">Tenang, kamu nggak sendirian. Ini masalah yang paling sering dialami anak muda, karyawan baru, dan pelaku usaha.</p>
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
              Eduwikan bantu kamu upgrade skill yang <span className="text-brand-yellow">beneran kepake</span> di dunia kerja dan usaha.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {["Excel dari nol + video", "Akuntansi & template laporan", "CV ATS & 100+ soal interview", "Semua dalam 1 aplikasi"].map((s) => (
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
/* PETA BELAJAR — pilih tujuan, lihat langkahnya                        */
/* ------------------------------------------------------------------ */
export function LearningPathSection({ products = [] }: { products?: Product[] }) {
  return (
    <section id="peta-belajar" className="bg-light py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>Peta Belajar</Eyebrow>
        <h2 className="mt-5 max-w-2xl text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Pilih Tujuanmu, Ikutin Langkahnya</h2>
        <LearningPathTabs products={products} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* D. SEMUA DALAM 1 APLIKASI — bento grid                               */
/* ------------------------------------------------------------------ */
type AppBlock = { icon: LucideIcon; tag: string; title: string; desc: string; items: string[] };

const BLOCKS: Record<"excel" | "accounting" | "career", AppBlock> = {
  excel: {
    icon: Sheet,
    tag: "Excel & Template Admin",
    title: "Jago Excel dari 0",
    desc: "Belajar lewat modul dan video, terus langsung praktik pakai template admin.",
    items: ["Modul Excel", "Modul Admin", "Video Excel Rumus dari 0", "Video Excel Tes Admin", "Template Admin", "Ikuti Sertifikat Tes Excel"],
  },
  accounting: {
    icon: Calculator,
    tag: "Accounting & Template Laporan Keuangan",
    title: "Paham Akuntansi, Laporan Rapi",
    desc: "Dari jurnal sampai laporan keuangan, lengkap sama latihan dan pembahasannya.",
    items: ["Modul Akuntansi Jasa", "Modul Akuntansi Dagang", "Modul Akuntansi Manufaktur", "Analisis Latihan Jurnal Akuntansi Jasa", "Analisis Latihan Akuntansi Dagang", "Analisis Latihan Akuntansi Manufaktur", "Template Laporan Keuangan & UMKM"],
  },
  career: {
    icon: Briefcase,
    tag: "Berkas Lengkap Career",
    title: "Siap Lamar Kerja",
    desc: "Semua yang kamu butuhin dari nyiapin CV sampai mantau lamaran.",
    items: ["CV ATS Indonesia, Inggris & Magang", "Cover Letter & Body Email Lamaran", "Template Portfolio PPTX", "100+ Pertanyaan Interview + Jawaban", "STAR Method & Tips Interview", "Job Application Tracker", "Career Checklist"],
  },
};

function BlockList({ items, dark = false, cols = false }: { items: string[]; dark?: boolean; cols?: boolean }) {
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

function BlockHead({ b, dark = false, yellow = false }: { b: AppBlock; dark?: boolean; yellow?: boolean }) {
  return (
    <div>
      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? "bg-brand-yellow text-navy-dark" : "bg-navy text-brand-yellow"}`}>
        <b.icon className="h-6 w-6" />
      </span>
      <p className={`mt-5 text-sm font-bold ${dark ? "text-brand-yellow" : yellow ? "text-navy-dark/60" : "text-navy/60"}`}>{b.tag}</p>
      <h3 className={`mt-1 text-2xl font-extrabold tracking-tight ${dark ? "text-white" : "text-navy-dark"}`}>{b.title}</h3>
      <p className={`mt-1.5 ${dark ? "text-white/70" : yellow ? "text-navy-dark/70" : "text-slate-500"}`}>{b.desc}</p>
    </div>
  );
}

export function Features() {
  const { excel, accounting, career } = BLOCKS;
  return (
    <section id="materi" className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>Isi Aplikasi Eduwikan</Eyebrow>
            <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Semua Fitur, Cukup dalam 1 Aplikasi</h2>
          </div>
          <p className="max-w-sm text-lg text-slate-600">Belajar Excel, akuntansi, sampai persiapan karier, semuanya dari satu akun. Nggak perlu pindah-pindah aplikasi.</p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-6">
          {/* Excel — besar, navy */}
          <article className="relative flex flex-col overflow-hidden rounded-[2rem] bg-navy p-7 sm:p-9 lg:col-span-4">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-yellow/15 blur-3xl" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <BlockHead b={excel} dark />
                <BlockList items={excel.items} dark cols />
              </div>
              <div className="hidden w-48 self-center md:block" aria-hidden="true">
                <div className="aspect-video rounded-2xl bg-white/[0.08] p-3 ring-1 ring-white/10">
                  <div className="flex h-full items-center justify-center rounded-xl bg-navy-dark">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-yellow text-navy-dark">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-center text-xs font-semibold text-white/60">Video materi langsung ditonton di web</p>
              </div>
            </div>
          </article>

          {/* Stat tile */}
          <div className="flex flex-col justify-between rounded-[2rem] bg-brand-yellow p-7 lg:col-span-2">
            <p className="text-sm font-bold text-navy-dark/70">Satu akun buat semuanya</p>
            <p className="mt-6 text-7xl font-extrabold leading-none tracking-tight text-navy-dark">3</p>
            <p className="mt-3 font-semibold text-navy-dark">produk belajar, beli sesuai kebutuhan, kebuka di akun yang sama</p>
          </div>

          {/* Accounting */}
          <article className="flex flex-col rounded-[2rem] bg-light p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-3">
            <BlockHead b={accounting} />
            <BlockList items={accounting.items} />
          </article>

          {/* Career */}
          <article className="flex flex-col rounded-[2rem] bg-light p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-3">
            <BlockHead b={career} />
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                ["Applied", "bg-sky-50 text-sky-700"],
                ["Interview", "bg-violet-50 text-violet-700"],
                ["Accepted", "bg-emerald-50 text-emerald-700"],
              ].map(([l, c]) => (
                <span key={l} className={`rounded-full px-3 py-1 text-xs font-bold ${c}`}>
                  {l}
                </span>
              ))}
            </div>
            <BlockList items={career.items} />
          </article>

          {/* Kelas Interaktif — coming soon */}
          <article className="relative flex flex-col overflow-hidden rounded-[2rem] bg-navy-dark p-7 text-white sm:p-9 lg:col-span-3">
            <span className="absolute right-6 top-6 rounded-full bg-brand-yellow px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy-dark">Coming Soon</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-brand-yellow">
              <Video className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-2xl font-extrabold tracking-tight">Kelas Interaktif</h3>
            <p className="mt-1.5 text-white/70">Kelas live bareng mentor, bisa tanya jawab langsung. Lagi kami siapin, pantau terus ya!</p>
          </article>

          {/* Affiliate */}
          <article className="flex flex-col rounded-[2rem] bg-light p-7 ring-1 ring-navy-100 sm:p-9 lg:col-span-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-yellow text-navy-dark">
              <HandCoins className="h-6 w-6" />
            </span>
            <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-navy-dark">Affiliate</h3>
            <p className="mt-1.5 text-slate-500">Bagiin link khusus kamu. Tiap ada yang beli lewat link itu, kamu dapet komisi. Klik, penjualan, dan saldo komisi bisa dipantau dari aplikasi.</p>
          </article>
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/register" className={buttonClass("navy", "lg", "!h-14 !rounded-2xl !px-7 text-base")}>
            Daftar Gratis & Lihat Isinya <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* E. PREVIEW APLIKASI                                                  */
/* ------------------------------------------------------------------ */
const CALLOUTS: [LucideIcon, string][] = [
  [Sheet, "Progress belajar Excel"],
  [Calculator, "Modul & latihan akuntansi"],
  [Play, "Video materi"],
  [FileText, "Template siap pakai"],
  [Briefcase, "Job Tracker & interview"],
  [HandCoins, "Komisi affiliate"],
];

export function AppPreview() {
  return (
    <section id="fitur" className="relative overflow-hidden bg-navy-dark py-24 text-white lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-yellow/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow dark>Preview Aplikasi</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em]">
            Satu Aplikasi Buat <span className="text-brand-yellow">Upgrade Skill &amp; Karier</span> Kamu.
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
    { icon: UserPlus, title: "Daftar Gratis", desc: "Bikin akun Eduwikan pakai email kamu." },
    { icon: ShoppingBag, title: "Pilih & Bayar", desc: "Pilih produk, bayar pakai QRIS, transfer, atau e-wallet." },
    { icon: KeyRound, title: "Langsung Kebuka", desc: "Begitu pembayaran masuk, produknya otomatis aktif di akunmu." },
    { icon: Rocket, title: "Mulai Upgrade Skill", desc: "Belajar kapan aja, dari HP atau laptop." },
  ];
  return (
    <section id="cara-kerja" className="bg-white py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>How It Works</Eyebrow>
        <h2 className="mt-5 max-w-2xl text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Cuma 4 Langkah, Langsung Bisa Belajar</h2>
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
    [Briefcase, "Admin & Staf Kantor"],
    [Store, "Pelaku UMKM"],
    [Repeat, "Career Switchers"],
    [Users, "Freelancer"],
  ];
  return (
    <section id="tentang" className="bg-light py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:px-8">
        <div>
          <Eyebrow>Tentang Kami</Eyebrow>
          <h2 className="mt-5 text-[clamp(2rem,4vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-navy-dark">Cocok Buat Kamu yang Mau Naik Level</h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600">
            Eduwikan itu tempat belajar buat anak muda Indonesia yang mau upgrade skill dan siap bersaing di dunia kerja. Mulai dari Excel, keuangan usaha, sampai persiapan karier, semuanya dijelasin pakai bahasa santai biar gampang dipraktekin.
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
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 text-sm font-bold text-navy hover:underline">
              <MessageSquareText className="h-4 w-4" /> WhatsApp {CONTACT.whatsappLabel}
            </a>
            <a href={`mailto:${CONTACT.email}`} className="mt-2 flex items-center gap-2 text-sm font-bold text-navy hover:underline">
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
        <h2 className="mt-8 text-[clamp(2.4rem,6vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-navy-dark">Upgrade Your Skills, Upgrade Your Career.</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg font-medium text-navy-dark/75">Jangan tunggu sampai kesempatan datang. Mulai upgrade skill hari ini bareng Eduwikan.</p>
        <a href="#produk" className="mt-10 inline-flex h-14 items-center gap-2 rounded-2xl bg-navy px-8 text-base font-bold text-white shadow-card transition hover:bg-navy-dark">
          Pilih Produk Sekarang <ArrowRight className="h-5 w-5" />
        </a>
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
          <p className="mt-4 max-w-sm text-sm leading-relaxed">Upgrade Your Skills, Upgrade Your Career. Belajar Excel, keuangan, dan persiapan karier pakai bahasa santai.</p>
        </div>
        <div>
          <p className="text-sm font-bold text-white">Navigasi</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ["#beranda", "Beranda"],
              ["#produk", "Produk"],
              ["#peta-belajar", "Peta Belajar"],
              ["#fitur", "Fitur"],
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
              <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-yellow">
                <MessageSquareText className="h-4 w-4" /> WhatsApp {CONTACT.whatsappLabel}
              </a>
            </li>
            <li>
              <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-yellow">
                <InstagramIcon /> {CONTACT.instagramHandle}
              </a>
            </li>
            <li>
              <a href={CONTACT.tiktok} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-brand-yellow">
                <Sparkles className="h-4 w-4" /> TikTok {CONTACT.instagramHandle}
              </a>
            </li>
            <li className="pt-2">
              <Link href="/login" className="hover:text-brand-yellow">
                Login Member
              </Link>
            </li>
            <li>
              <Link href="/dashboard/affiliate" className="hover:text-brand-yellow">
                Jadi Affiliate
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="pointer-events-none select-none px-5 text-center text-[clamp(4rem,17vw,15rem)] font-extrabold leading-[0.8] tracking-[-0.05em] text-white/[0.04]" aria-hidden="true">
        EDUWIKAN
      </p>
      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-6 text-xs lg:px-8">© {new Date().getFullYear()} Eduwikan. All rights reserved.</p>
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
