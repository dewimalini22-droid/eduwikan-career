import type { JobStatus, QuestionCategory } from "./types";

export const JOB_STATUSES: { value: JobStatus; label: string; tone: "gray" | "blue" | "yellow" | "purple" | "green" | "red" }[] = [
  { value: "wishlist", label: "Wishlist", tone: "gray" },
  { value: "applied", label: "Applied", tone: "blue" },
  { value: "under_review", label: "Under Review", tone: "yellow" },
  { value: "interview", label: "Interview", tone: "purple" },
  { value: "accepted", label: "Accepted", tone: "green" },
  { value: "rejected", label: "Rejected", tone: "red" },
];

export const JOB_SOURCES = ["LinkedIn", "JobStreet", "Glints", "Kalibrr", "Indeed", "Website Perusahaan", "Instagram", "Referral", "Job Fair", "Lainnya"];

export const QUESTION_CATEGORIES: { value: QuestionCategory; label: string; description: string }[] = [
  { value: "hr", label: "HR Interview", description: "Pertanyaan umum dari tim HR tentang dirimu, motivasi, dan ekspektasi." },
  { value: "user", label: "User Interview", description: "Pertanyaan teknis dan situasional dari calon atasan." },
  { value: "behavioral", label: "Behavioral (STAR)", description: "Pertanyaan berbasis pengalaman, jawab dengan metode STAR." },
  { value: "fresh_graduate", label: "Fresh Graduate", description: "Pertanyaan yang sering ditanyakan ke lulusan baru." },
  { value: "internship", label: "Internship", description: "Pertanyaan untuk pelamar program magang." },
  { value: "sulit", label: "Pertanyaan Sulit", description: "Pertanyaan menjebak dan cara menjawabnya dengan tenang." },
];

/** Checklist karier. Progress tersimpan di tabel user_progress (item_type = 'checklist'). */
export const CAREER_CHECKLIST: { group: string; items: { id: string; label: string }[] }[] = [
  {
    group: "Dokumen Lamaran",
    items: [
      { id: "doc-cv-id", label: "CV ATS Bahasa Indonesia sudah final" },
      { id: "doc-cv-en", label: "CV ATS Bahasa Inggris sudah final" },
      { id: "doc-cover", label: "Cover letter disesuaikan dengan posisi" },
      { id: "doc-portfolio", label: "Portfolio berisi 3 sampai 5 proyek terbaik" },
      { id: "doc-email", label: "Template body email lamaran siap dipakai" },
      { id: "doc-pdf", label: "Semua dokumen disimpan dalam PDF dengan nama file rapi" },
    ],
  },
  {
    group: "Profil Profesional",
    items: [
      { id: "pro-linkedin", label: "Profil LinkedIn lengkap dan foto profesional" },
      { id: "pro-email", label: "Memakai alamat email yang profesional" },
      { id: "pro-sosmed", label: "Media sosial pribadi sudah dirapikan" },
    ],
  },
  {
    group: "Sebelum Interview",
    items: [
      { id: "int-research", label: "Riset perusahaan: produk, nilai, berita terbaru" },
      { id: "int-jd", label: "Membaca ulang deskripsi pekerjaan" },
      { id: "int-star", label: "Menyiapkan 3 cerita pengalaman dengan metode STAR" },
      { id: "int-questions", label: "Menyiapkan 2 sampai 3 pertanyaan untuk pewawancara" },
      { id: "int-outfit", label: "Pakaian dan perlengkapan sudah disiapkan" },
      { id: "int-tech", label: "Cek koneksi, kamera, dan mic untuk interview online" },
    ],
  },
  {
    group: "Sesudah Interview",
    items: [
      { id: "post-thanks", label: "Mengirim email terima kasih dalam 24 jam" },
      { id: "post-notes", label: "Mencatat pertanyaan dan hasil di Job Tracker" },
      { id: "post-followup", label: "Follow up jika belum ada kabar setelah 1 sampai 2 minggu" },
    ],
  },
];

export const CHECKLIST_TOTAL = CAREER_CHECKLIST.reduce((n, g) => n + g.items.length, 0);

export const DOCUMENT_NAV = [
  { slug: "cv-ats", label: "CV ATS" },
  { slug: "cover-letter", label: "Cover Letter" },
  { slug: "email-templates", label: "Email Templates" },
  { slug: "portfolio", label: "Portfolio" },
];

export const FILE_TYPE_LABEL: Record<string, string> = {
  docx: "DOCX",
  pdf: "PDF",
  pptx: "PPTX",
  xlsx: "XLSX",
  gdocs: "Google Docs",
  link: "Link",
};

export const LANGUAGE_LABEL: Record<string, string> = { id: "Indonesia", en: "English", "id-en": "ID + EN" };

export const CONTACT = {
  // GUESS: ganti dengan kontak resmi Eduwikan
  instagram: "https://instagram.com/eduwikan.id",
  instagramHandle: "@eduwikan.id",
  email: "halo@eduwikan.id",
  whatsapp: "",
};
