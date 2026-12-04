"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button, Field, Input } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import { EMAIL_RE, friendlyAuthError } from "@/lib/utils";

type Errors = Partial<Record<"name" | "email" | "password" | "confirm" | "terms" | "form", string>>;

export function RegisterForm() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (form.name.trim().length < 3) next.name = "Nama lengkapnya minimal 3 huruf ya.";
    if (!EMAIL_RE.test(form.email)) next.email = "Format email-nya belum bener nih.";
    if (form.password.length < 8) next.password = "Password-nya minimal 8 karakter ya.";
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) next.password = "Campur huruf dan angka biar lebih aman.";
    if (form.confirm !== form.password) next.confirm = "Password-nya belum sama, coba cek lagi.";
    if (!form.terms) next.terms = "Centang dulu persetujuan Terms & Conditions-nya ya.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: { full_name: form.name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    setLoading(false);
    if (error) {
      setErrors({ form: friendlyAuthError(error.message) });
      return;
    }
    // Supabase mengembalikan user tanpa identities bila email sudah terdaftar
    if (data.user && data.user.identities?.length === 0) {
      setErrors({ form: "Email ini udah pernah didaftarin. Langsung login aja, atau reset password kalau lupa." });
      return;
    }
    setSentTo(form.email.trim());
  }

  if (sentTo) {
    return (
      <div className="animate-fade-up text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-50 text-navy">
          <MailCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-navy-dark">Cek email kamu</h1>
        <p className="mt-3 text-slate-600">
          Kami udah kirim link verifikasi ke <b className="text-navy-dark">{sentTo}</b>. Klik link-nya buat aktifin akun, abis itu kamu bisa login.
        </p>
        <p className="mt-6 text-sm text-slate-500">Belum nemu email-nya? Coba intip folder spam atau promosi.</p>
        <Link href="/login" className="mt-8 inline-block font-bold text-navy hover:underline">
          Kembali ke halaman login
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-dark">Yuk, bikin akun dulu</h1>
      <p className="mt-2 text-slate-500">Cuma butuh semenit, terus kamu siap mulai.</p>

      {errors.form && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</div>}

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <Field label="Nama Lengkap" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" placeholder="Nama lengkap kamu" value={form.name} onChange={set("name")} invalid={!!errors.name} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" placeholder="nama@email.com" value={form.email} onChange={set("email")} invalid={!!errors.email} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password} hint="Minimal 8 karakter, campur huruf dan angka.">
          <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={set("password")} invalid={!!errors.password} />
        </Field>
        <Field label="Konfirmasi Password" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} invalid={!!errors.confirm} />
        </Field>
        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
            <input type="checkbox" checked={form.terms} onChange={set("terms")} className="mt-0.5 h-4 w-4 rounded border-navy-100 accent-navy" />
            <span>
              Saya menyetujui{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-navy hover:underline">
                Terms &amp; Conditions
              </Link>{" "}
              Eduwikan Career.
            </span>
          </label>
          {errors.terms && <p className="mt-1.5 text-xs text-red-600">{errors.terms}</p>}
        </div>
        <Button type="submit" variant="navy" size="lg" className="w-full" loading={loading}>
          Buat Akun
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-500">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-navy hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
}
