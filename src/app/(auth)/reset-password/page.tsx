"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button, Field } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/utils";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setHasSession(!!data.user));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (password.length < 8) next.password = "Password-nya minimal 8 karakter ya.";
    if (confirm !== password) next.confirm = "Password-nya belum sama, coba cek lagi.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setLoading(false);
      return setErrors({ form: friendlyAuthError(error.message) });
    }
    await supabase.auth.signOut();
    router.replace("/login?reset=1");
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-dark">Buat password baru</h1>
      <p className="mt-2 text-slate-500">Pilih password yang kuat, tapi tetap gampang kamu ingat ya.</p>
      {hasSession === false && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Link-nya udah kedaluwarsa atau nggak valid. Minta link baru lewat halaman Lupa Password ya.
        </div>
      )}
      {errors.form && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</div>}
      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <Field label="Password Baru" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!errors.password} />
        </Field>
        <Field label="Konfirmasi Password Baru" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} invalid={!!errors.confirm} />
        </Field>
        <Button type="submit" variant="navy" size="lg" className="w-full" loading={loading} disabled={hasSession === false}>
          Simpan Password
        </Button>
      </form>
    </div>
  );
}
