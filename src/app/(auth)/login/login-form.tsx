"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Button, Field, Input } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import { EMAIL_RE, friendlyAuthError } from "@/lib/utils";
import { REMEMBER_KEY, SESSION_MARK_KEY } from "@/lib/session-flags";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>(() => {
    const e = params.get("error");
    if (e === "nonaktif") return { form: "Akunmu lagi dinonaktifkan. Coba hubungi admin Eduwikan ya." };
    if (e === "link") return { form: "Link-nya udah kedaluwarsa atau nggak valid. Coba ulangi lagi ya." };
    return {};
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (params.get("verified")) toast.success("Email kamu udah terverifikasi. Yuk login!");
    if (params.get("reset")) toast.success("Password baru udah kesimpan. Login pakai password baru ya.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email)) next.email = "Format email-nya belum bener nih.";
    if (!password) next.password = "Password-nya jangan lupa diisi ya.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setLoading(false);
      setErrors({ form: friendlyAuthError(error.message) });
      return;
    }
    if (remember) localStorage.removeItem(REMEMBER_KEY);
    else localStorage.setItem(REMEMBER_KEY, "0");
    sessionStorage.setItem(SESSION_MARK_KEY, "1");
    await supabase.from("activity_logs").insert({ user_id: data.user.id, action: "login" });
    toast.success("Berhasil masuk. Yuk lanjut!");
    const dest = params.get("next");
    router.replace(dest && dest.startsWith("/") && !dest.startsWith("//") ? dest : "/dashboard");
    router.refresh();
  }

  return (
    <div className="animate-fade-up">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-dark">Hai, welcome back!</h1>
      <p className="mt-2 text-slate-500">Login dulu yuk, lanjutin persiapan kariermu.</p>

      {errors.form && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</div>}

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!errors.email} />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" autoComplete="current-password" placeholder="Password kamu" value={password} onChange={(e) => setPassword(e.target.value)} invalid={!!errors.password} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-slate-600">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-navy-100 accent-navy" />
            Remember me
          </label>
          <Link href="/forgot-password" className="font-semibold text-navy hover:underline">
            Lupa password?
          </Link>
        </div>
        <Button type="submit" variant="navy" size="lg" className="w-full" loading={loading}>
          Login
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-500">
        Belum punya akun?{" "}
        <Link href="/register" className="font-bold text-navy hover:underline">
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
