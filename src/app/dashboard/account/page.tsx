"use client";

import { BadgeCheck, Camera, KeyRound, Lock, UserCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { isAccessActive, useMember } from "@/components/dashboard/member-context";
import { PRODUCT_META, PRODUCT_ORDER } from "@/lib/constants";
import { Badge, Button, Card, Field, Input, PageHeader } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/toast";
import { logActivity } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";
import { formatDate, friendlyAuthError, initials } from "@/lib/utils";


export default function AccountPage() {
  const { user, profile, accessRows, access, products, role, refresh } = useMember();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile?.full_name ?? "");
  const [savingName, setSavingName] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [savingPw, setSavingPw] = useState(false);

  async function saveName(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) return toast.error("Namanya minimal 3 huruf ya.");
    setSavingName(true);
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", user.id);
    if (!error) await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    setSavingName(false);
    if (error) return toast.error("Gagal menyimpan: " + error.message);
    toast.success("Sip, nama kamu udah diganti.");
    logActivity(user.id, "profile_update", { title: "Nama" });
    refresh();
  }

  async function uploadAvatar(file: File) {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return toast.error("Pakai gambar PNG, JPG, atau WEBP ya.");
    if (file.size > 2 * 1024 * 1024) return toast.error("Ukuran fotonya maksimal 2 MB ya.");
    setUploading(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
    if (upErr) {
      setUploading(false);
      return toast.error("Upload gagal: " + upErr.message);
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error } = await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", user.id);
    // hapus foto lama milik user
    if (!error && profile?.avatar_url?.includes(`/avatars/${user.id}/`)) {
      const old = profile.avatar_url.split("/avatars/")[1];
      if (old) supabase.storage.from("avatars").remove([old]);
    }
    setUploading(false);
    if (error) return toast.error(error.message);
    toast.success("Foto profil baru udah kepasang. Kece!");
    refresh();
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pw.current) errs.current = "Masukin password yang sekarang dulu ya.";
    if (pw.next.length < 8) errs.next = "Password baru minimal 8 karakter.";
    if (pw.confirm !== pw.next) errs.confirm = "Konfirmasi password tidak sama.";
    setPwErrors(errs);
    if (Object.keys(errs).length) return;
    setSavingPw(true);
    const supabase = createClient();
    const { error: verifyErr } = await supabase.auth.signInWithPassword({ email: user.email!, password: pw.current });
    if (verifyErr) {
      setSavingPw(false);
      return setPwErrors({ current: "Password yang sekarang salah nih." });
    }
    const { error } = await supabase.auth.updateUser({ password: pw.next });
    setSavingPw(false);
    if (error) return toast.error(friendlyAuthError(error.message));
    setPw({ current: "", next: "", confirm: "" });
    toast.success("Password udah diganti. Akunmu makin aman!");
    logActivity(user.id, "profile_update", { title: "Password" });
  }

  const displayName = profile?.full_name || user.email || "";
  const ownedCount = Object.values(access).filter(Boolean).length;

  return (
    <div className="animate-fade-up">
      <PageHeader title="My Account" description="Atur profil, keamanan akun, dan cek status aksesmu di sini." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 text-center">
          <div className="relative mx-auto h-24 w-24">
            {profile?.avatar_url ? (
              <Image src={profile.avatar_url} alt="Foto profil" width={96} height={96} className="h-24 w-24 rounded-full object-cover" unoptimized />
            ) : (
              <span className="flex h-24 w-24 items-center justify-center rounded-full bg-navy text-2xl font-bold text-brand-yellow">{initials(displayName)}</span>
            )}
            <button onClick={() => fileRef.current?.click()} disabled={uploading} className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-brand-yellow text-navy-dark shadow-soft hover:bg-brand-yellow-dark" aria-label="Ubah foto profil">
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
          </div>
          <p className="mt-4 font-bold text-navy-dark">{displayName}</p>
          <p className="text-sm text-slate-500">{user.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone={role === "admin" ? "purple" : "navy"}>{role === "admin" ? "Admin" : "Member"}</Badge>
            <Badge tone={ownedCount ? "green" : "yellow"}>{ownedCount} produk</Badge>
          </div>
          {uploading && <p className="mt-3 text-xs text-slate-500">Mengunggah foto...</p>}
          <p className="mt-6 text-xs text-slate-400">Bergabung {formatDate(profile?.created_at)}</p>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-navy-dark">Produk Kamu</h2>
              <Link href="/dashboard/produk" className="text-sm font-semibold text-navy hover:underline">
                Riwayat pembayaran
              </Link>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {PRODUCT_ORDER.map((slug) => {
                const row = accessRows.find((r) => r.product === slug);
                const on = access[slug];
                const name = products.find((p) => p.slug === slug)?.name ?? PRODUCT_META[slug].short;
                return (
                  <li key={slug} className={`rounded-xl p-4 ${on ? "bg-emerald-50" : "bg-light"}`}>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      {on ? <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" /> : <Lock className="h-3.5 w-3.5" />} {PRODUCT_META[slug].emoji} {PRODUCT_META[slug].short}
                    </p>
                    <p className="mt-1 text-sm font-bold text-navy-dark">{name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {role === "admin" && !row
                        ? "Akses admin"
                        : on
                          ? row?.expires_at
                            ? `Aktif s/d ${formatDate(row.expires_at)}`
                            : "Aktif selamanya"
                          : row && !isAccessActive(row)
                            ? "Udah habis"
                            : "Belum dibeli"}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-navy" />
              <h2 className="font-bold text-navy-dark">Profil</h2>
            </div>
            <form onSubmit={saveName} className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <Field label="Nama Lengkap" htmlFor="full_name">
                <Input id="full_name" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Button type="submit" variant="navy" loading={savingName}>
                Simpan Nama
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-navy" />
              <h2 className="font-bold text-navy-dark">Ubah Password</h2>
            </div>
            <form onSubmit={changePassword} className="mt-4 grid gap-4 sm:grid-cols-3" noValidate>
              <Field label="Password saat ini" error={pwErrors.current}>
                <PasswordInput value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} autoComplete="current-password" invalid={!!pwErrors.current} />
              </Field>
              <Field label="Password baru" error={pwErrors.next}>
                <PasswordInput value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" invalid={!!pwErrors.next} />
              </Field>
              <Field label="Konfirmasi" error={pwErrors.confirm}>
                <PasswordInput value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" invalid={!!pwErrors.confirm} />
              </Field>
              <div className="sm:col-span-3 sm:flex sm:justify-end">
                <Button type="submit" variant="navy" loading={savingPw}>
                  Ubah Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
