# Eduwikan Career

Platform persiapan karier: landing page, aplikasi member (Supabase Auth), dashboard, dokumen karier, Interview Preparation, Job Application Tracker, Career Checklist, My Account, dan Admin Dashboard dengan role-based access.

**Teknologi:** Next.js 16 (App Router) · Tailwind CSS 4 · Supabase (Auth, Postgres + RLS, Storage) · TypeScript

## 1. Menyiapkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor**, jalankan isi file berikut secara berurutan:
   - `supabase/migrations/20261204000000_init.sql` (tabel, fungsi, trigger, RLS, bucket storage)
   - `supabase/seed.sql` (kategori, daftar dokumen, 6 materi panduan, 32 pertanyaan interview)
3. **Authentication > URL Configuration**
   - Site URL: URL website kamu (mis. `https://career.eduwikan.id`, atau `http://localhost:3000` saat development)
   - Redirect URLs: tambahkan `https://DOMAIN-KAMU/auth/callback` dan `http://localhost:3000/auth/callback`
4. **Authentication > Sign In / Providers > Email**: pastikan *Confirm email* aktif (verifikasi email).
5. Disarankan: atur SMTP sendiri (Authentication > Emails > SMTP) agar email verifikasi tidak dibatasi kuota bawaan Supabase.

## 2. Menjalankan secara lokal

```bash
cp .env.example .env.local   # isi URL, publishable key, secret key
npm install
npm run dev                  # http://localhost:3000
```

## 3. Membuat admin pertama

Daftar akun lewat `/register`, verifikasi email, lalu jalankan di SQL Editor:

```sql
update public.user_roles set role = 'admin'
  where user_id = (select id from auth.users where email = 'EMAIL-ADMIN@contoh.com');
```

Login ulang, menu **Admin Dashboard** muncul di sidebar (`/admin`).

## 4. Alur akses member

- User baru otomatis berstatus **akses belum aktif** (tidak ada akses premium otomatis).
- Admin mengaktifkan akses di **Admin > Pengguna** (tombol *Aktifkan* atau *Edit* untuk atur paket, masa berlaku, catatan order).
- Materi, template, pertanyaan interview, tracker, dan checklist hanya bisa dibuka member dengan akses aktif. Ini dijaga oleh RLS di database, bukan hanya di tampilan.

## 5. Mengunggah file template

**Admin > Materi & File > Dokumen & File**: unggah DOCX/PDF/PPTX/XLSX dan gambar preview. File disimpan di bucket privat `materials`; member mengunduh lewat signed URL yang berlaku singkat. Bisa juga isi link Google Docs untuk tombol *Open Template*.

## 6. Deploy

Paling mudah ke Vercel: import repository, isi environment variable yang sama dengan `.env.local` (`NEXT_PUBLIC_SITE_URL` = domain produksi), lalu deploy.

## Struktur

```
src/app/                 halaman (landing, auth, dashboard, admin, api)
src/components/landing   section landing page
src/components/dashboard shell member, gate akses, dokumen, checklist
src/components/admin     shell admin & tab pengelolaan konten
src/lib/                 Supabase client, tipe, konstanta
src/proxy.ts             refresh sesi + proteksi /dashboard dan /admin
supabase/                migrasi SQL & seed
```

## Keamanan

- RLS aktif di semua tabel; member hanya bisa membaca/menulis datanya sendiri.
- Role disimpan di tabel `user_roles` yang hanya bisa diubah admin.
- Member tidak bisa mengubah `is_active` atau email di profilnya (trigger).
- Aksi admin yang butuh hak penuh (tambah/hapus/blokir user) lewat route handler server dengan secret key, setelah memeriksa role admin.
- Halaman `/admin` dicek di proxy dan di klien; data admin tetap dilindungi RLS.
