import { Award, BookOpen, Briefcase, ClipboardCheck, Factory, FileSpreadsheet, FileText, Mail, MessageSquareText, PlayCircle, Presentation, Store, type LucideIcon } from "lucide-react";
import type { CareerDocument, Category, LearningMaterial, ProductSlug, UserProgress } from "@/lib/types";

/**
 * Peta belajar: urutan langkah per tujuan. Dipakai di beranda depan dan beranda member.
 * `category` = slug di tabel material_categories. Judul isinya selalu diambil dari database.
 */
type StepSource =
  /** need "all": semua isi harus selesai. "any": cukup satu (misalnya template, orang cuma butuh yang cocok). */
  | { kind: "materials" | "documents"; category: string; need: "all" | "any" }
  | { kind: "questions"; need: number }
  | { kind: "jobs"; need: number };

export type PathStep = { title: string; desc: string; icon: LucideIcon; href: string; sources: StepSource[] };
export type LearningPath = { goal: string; promise: string; steps: PathStep[] };

export const LEARNING_PATHS: Record<ProductSlug, LearningPath> = {
  excel: {
    goal: "Mau jago Excel",
    promise: "Dari belum pernah buka Excel sampai siap ikut tes admin.",
    steps: [
      { title: "Baca modul dasar", desc: "Kenalan sama sel, rumus, sampai bikin dashboard.", icon: BookOpen, href: "/dashboard/excel/excel-modul", sources: [{ kind: "materials", category: "excel-modul", need: "all" }] },
      { title: "Tonton video rumus dari 0", desc: "Lihat cara pakainya, terus ikutin di Excel kamu.", icon: PlayCircle, href: "/dashboard/excel/excel-video-rumus", sources: [{ kind: "documents", category: "excel-video-rumus", need: "all" }] },
      {
        title: "Praktik kerjaan admin",
        desc: "Kerjain studi kasus, terus coba template adminnya.",
        icon: FileSpreadsheet,
        href: "/dashboard/excel/excel-modul-admin",
        sources: [
          { kind: "materials", category: "excel-modul-admin", need: "all" },
          { kind: "documents", category: "excel-file", need: "any" },
        ],
      },
      { title: "Latihan soal tes admin", desc: "Bahas soal yang sering keluar pas rekrutmen.", icon: ClipboardCheck, href: "/dashboard/excel/excel-video-tes", sources: [{ kind: "documents", category: "excel-video-tes", need: "all" }] },
      { title: "Ikut tes & ambil sertifikat", desc: "Buktiin skill kamu, sertifikatnya bisa masuk CV.", icon: Award, href: "/dashboard/excel/excel-sertifikat", sources: [{ kind: "documents", category: "excel-sertifikat", need: "any" }] },
    ],
  },
  accounting: {
    goal: "Mau paham akuntansi",
    promise: "Mulai dari yang paling simpel, sampai bisa bikin laporan sendiri.",
    steps: [
      { title: "Pahami akuntansi jasa", desc: "Paling gampang buat mulai: jurnal, laba rugi, neraca.", icon: BookOpen, href: "/dashboard/accounting/akuntansi-jasa", sources: [{ kind: "materials", category: "akuntansi-jasa", need: "all" }] },
      { title: "Latihan jurnal jasa", desc: "Kerjain soalnya dulu, baru cek pembahasannya.", icon: ClipboardCheck, href: "/dashboard/accounting/latihan-jasa", sources: [{ kind: "documents", category: "latihan-jasa", need: "all" }] },
      { title: "Naik ke akuntansi dagang", desc: "Belajar pembelian, penjualan, persediaan, dan HPP.", icon: Store, href: "/dashboard/accounting/akuntansi-dagang", sources: [{ kind: "materials", category: "akuntansi-dagang", need: "all" }] },
      { title: "Latihan soal dagang", desc: "Asah lagi pakai soal dan pembahasannya.", icon: ClipboardCheck, href: "/dashboard/accounting/latihan-dagang", sources: [{ kind: "documents", category: "latihan-dagang", need: "all" }] },
      {
        title: "Lanjut ke manufaktur",
        desc: "Hitung biaya produksi, terus kerjain latihannya.",
        icon: Factory,
        href: "/dashboard/accounting/akuntansi-manufaktur",
        sources: [
          { kind: "materials", category: "akuntansi-manufaktur", need: "all" },
          { kind: "documents", category: "latihan-manufaktur", need: "all" },
        ],
      },
      { title: "Bikin laporan keuangan sendiri", desc: "Isi template laporan yang rumusnya udah jadi.", icon: FileSpreadsheet, href: "/dashboard/accounting/accounting-template", sources: [{ kind: "documents", category: "accounting-template", need: "any" }] },
    ],
  },
  career: {
    goal: "Mau siap kerja",
    promise: "Dari nyiapin CV sampai lamaran kamu kepantau rapi.",
    steps: [
      { title: "Bikin CV ATS", desc: "Pilih template yang cocok, terus isi datamu.", icon: FileText, href: "/dashboard/documents/cv-ats", sources: [{ kind: "documents", category: "cv-ats", need: "any" }] },
      {
        title: "Siapin cover letter & email",
        desc: "Tinggal sesuaiin sama posisi yang kamu lamar.",
        icon: Mail,
        href: "/dashboard/documents/cover-letter",
        sources: [
          { kind: "documents", category: "cover-letter", need: "any" },
          { kind: "documents", category: "email-templates", need: "any" },
        ],
      },
      { title: "Rapiin portfolio", desc: "Tunjukin hasil kerja terbaikmu.", icon: Presentation, href: "/dashboard/documents/portfolio", sources: [{ kind: "documents", category: "portfolio", need: "any" }] },
      { title: "Latihan interview", desc: "Pelajari minimal 10 pertanyaan dan contoh jawabannya.", icon: MessageSquareText, href: "/dashboard/interview/questions", sources: [{ kind: "questions", need: 10 }] },
      { title: "Lamar & catat di Job Tracker", desc: "Kirim lamaran pertamamu, terus pantau statusnya.", icon: Briefcase, href: "/dashboard/tracker", sources: [{ kind: "jobs", need: 1 }] },
    ],
  },
};

export type PathData = {
  categories: Pick<Category, "id" | "slug">[];
  materials: Pick<LearningMaterial, "slug" | "title" | "category_id">[];
  documents: Pick<CareerDocument, "id" | "title" | "category_id" | "file_path" | "external_url">[];
  progress: Pick<UserProgress, "item_type" | "item_id">[];
  questionCount: number;
  jobCount: number;
};

export type StepStatus = {
  step: PathStep;
  done: number;
  total: number;
  /** "empty" = isinya belum diupload admin, jadi dilewati */
  state: "done" | "open" | "empty";
  /** isi berikutnya yang belum selesai */
  next: { title: string; href: string };
};

function sourceStatus(source: StepSource, step: PathStep, data: PathData): { done: number; total: number; next?: StepStatus["next"] } {
  if (source.kind === "jobs") return { done: Math.min(data.jobCount, source.need), total: source.need };
  if (source.kind === "questions") {
    const total = Math.min(source.need, data.questionCount);
    return { done: Math.min(data.progress.filter((p) => p.item_type === "question").length, total), total };
  }

  const categoryId = data.categories.find((c) => c.slug === source.category)?.id;
  if (!categoryId) return { done: 0, total: 0 };
  const type = source.kind === "materials" ? "material" : "document";
  const finished = new Set(data.progress.filter((p) => p.item_type === type).map((p) => p.item_id));
  const sectionHref = `${step.href.slice(0, step.href.lastIndexOf("/"))}/${source.category}`;
  const items =
    source.kind === "materials"
      ? data.materials.filter((m) => m.category_id === categoryId).map((m) => ({ id: m.slug, title: m.title, href: `/dashboard/materials/${m.slug}` }))
      : // file yang belum diupload nggak dihitung, biar member nggak mentok
        data.documents.filter((d) => d.category_id === categoryId && (d.file_path || d.external_url)).map((d) => ({ id: d.id, title: d.title, href: sectionHref }));

  const doneCount = items.filter((i) => finished.has(i.id)).length;
  const total = source.need === "any" ? Math.min(1, items.length) : items.length;
  const done = Math.min(doneCount, total);
  return { done, total, next: done < total ? items.find((i) => !finished.has(i.id)) : undefined };
}

export function pathStatus(path: LearningPath, data: PathData): StepStatus[] {
  return path.steps.map((step) => {
    const parts = step.sources.map((s) => sourceStatus(s, step, data));
    const done = parts.reduce((n, p) => n + p.done, 0);
    const total = parts.reduce((n, p) => n + p.total, 0);
    const next = parts.find((p) => p.next)?.next;
    return {
      step,
      done,
      total,
      state: total === 0 ? "empty" : done >= total ? "done" : "open",
      next: next ? { title: next.title, href: next.href } : { title: step.title, href: step.href },
    };
  });
}
