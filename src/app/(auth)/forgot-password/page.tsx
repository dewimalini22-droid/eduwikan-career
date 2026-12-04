"use client";

import { ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/ui/primitives";
import { createClient } from "@/lib/supabase/client";
import { EMAIL_RE, friendlyAuthError } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) return setError("Format email-nya belum bener nih.");
    setError("");
    setLoading(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) return setError(friendlyAuthError(error.message));
    setSent(true);
  }

  return (
    <div className="animate-fade-up">
      <Link href="/login" className="mb-8 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy">
        <ArrowLeft className="h-4 w-4" /> Kembali ke login
      </Link>
      {sent ? (
        <div>
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-50 text-navy">
            <MailCheck className="h-7 w-7" />
          </span>
          <h1 className="mt-6 text-2xl font-extrabold text-navy-dark">Cek email kamu</h1>
          <p className="mt-3 text-slate-600">
            Kalau <b>{email}</b> terdaftar, link buat bikin password baru udah meluncur ke email kamu.
          </p>
        </div>
      ) : (
        <>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-dark">Lupa password?</h1>
          <p className="mt-2 text-slate-500">Santai, masukin email akunmu aja. Nanti kami kirimin link buat bikin password baru.</p>
          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            <Field label="Email" htmlFor="email" error={error}>
              <Input id="email" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error} />
            </Field>
            <Button type="submit" variant="navy" size="lg" className="w-full" loading={loading}>
              Kirim Link Reset
            </Button>
          </form>
        </>
      )}
    </div>
  );
}
