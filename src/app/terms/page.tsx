import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = { title: "Terms & Conditions" };

// GUESS: isi syarat dan ketentuan ini adalah draf. Mohon ditinjau dan disesuaikan oleh pemilik Eduwikan.
export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <Logo />
      <h1 className="mt-10 text-3xl font-extrabold text-navy-dark">Terms &amp; Conditions</h1>
      <p className="mt-2 text-sm text-slate-500">Draf. Terakhir diperbarui Desember 2026.</p>
      <div className="prose-eduwikan mt-8 text-slate-700">
        <h2>1. Akun</h2>
        <p>Kamu bertanggung jawab menjaga kerahasiaan email dan password akunmu. Satu akun hanya untuk satu pengguna.</p>
        <h2>2. Akses materi</h2>
        <p>Akses materi diberikan setelah akun diaktifkan oleh Eduwikan sesuai paket yang kamu dapatkan. Masa berlaku akses dapat dilihat di menu My Account.</p>
        <h2>3. Penggunaan template</h2>
        <p>Template boleh digunakan dan diedit untuk keperluan pribadi. Dilarang menjual ulang, membagikan, atau mendistribusikan materi kepada pihak lain.</p>
        <h2>4. Data pribadi</h2>
        <p>Data yang kamu simpan (misalnya data lamaran di Job Tracker) hanya dapat diakses oleh akunmu sendiri dan tidak kami bagikan ke pihak ketiga.</p>
        <h2>5. Penonaktifan akun</h2>
        <p>Eduwikan berhak menonaktifkan akun yang melanggar ketentuan ini.</p>
      </div>
    </main>
  );
}
