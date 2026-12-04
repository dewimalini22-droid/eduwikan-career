# Eduwikan

Platform belajar dengan 3 produk yang dijual terpisah: **Excel** (Belajar Excel dari 0), **Accounting** (Template Keuangan & Bisnis), dan **Career** (CV & Persiapan Karier). Satu akun, akses per produk, pembayaran otomatis lewat Xendit, plus Admin Dashboard dengan role-based access.

**Teknologi:** Next.js 16 (App Router) · Tailwind CSS 4 · Supabase (Auth, Postgres + RLS, Storage) · TypeScript

## 1. Menyiapkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor**, jalankan isi file berikut secara berurutan:
   - `supabase/migrations/20261204000000_init.sql` (tabel, fungsi, trigger, RLS, bucket storage)
   - `supabase/seed.sql` (kategori, daftar dokumen, 6 materi panduan, 32 pertanyaan interview)
   - `supabase/migrations/20261205000000_products.sql` (3 produk, akses per produk, order pembayaran)
   - `supabase/seed_products.sql` (modul & template awal Excel dan Accounting)
   - `supabase/migrations/20261206000000_affiliates.sql` (affiliate, klik, komisi, pencairan)
   - `supabase/migrations/20261207000000_product_sections.sql` (bagian-bagian Excel & Accounting, dukungan video)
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

## 4. Produk, pembayaran, dan akses

- User baru belum punya produk apa pun. Tiap produk dibuka terpisah (tabel `product_access`): beli Excel, Accounting dan Career tetap kekunci.
- **Admin > Produk & Harga**: isi harga, centang *Jual online* supaya tombol **Beli** muncul. Kalau belum dicentang, tombol diarahkan ke WhatsApp admin.
- Alur bayar: user klik Beli → server bikin order + invoice Xendit (`/api/checkout`) → user bayar di halaman Xendit (QRIS, VA, e-wallet, retail) → Xendit memanggil `/api/webhooks/xendit` → server cek `x-callback-token`, ambil ulang invoice dari API Xendit, lalu fungsi DB `mark_order_paid` menandai order lunas dan membuka produknya.
- Admin tetap bisa buka/cabut akses manual per produk di **Admin > Pengguna > Edit** (misalnya bayar transfer).
- Semua konten dijaga RLS: dokumen & materi per kolom `product`, file storage per folder `<produk>/...`, fitur karier (pertanyaan interview, tracker, checklist) butuh produk `career`.

### Menyambungkan Xendit

1. Daftar dan verifikasi bisnis di https://dashboard.xendit.co.
2. **Settings > API Keys**: buat secret key dengan izin *Write* untuk Money-In → isi `XENDIT_SECRET_KEY` di Vercel.
3. **Settings > Webhooks**: salin *Webhook verification token* → isi `XENDIT_CALLBACK_TOKEN`. Di bagian **Invoices paid**, isi URL `https://DOMAIN-KAMU/api/webhooks/xendit`.
4. Tes dulu pakai mode Test (`xnd_development_...`), baru ganti ke key Live.

### Affiliate

- Member daftar di **Dashboard > Affiliate** (kode + rekening/e-wallet), admin menyetujui di **Admin > Affiliate**.
- Link `https://DOMAIN/?ref=kode` menyimpan cookie 30 hari (klik terakhir yang dihitung) dan mencatat klik.
- Saat order Xendit lunas, `mark_order_paid` otomatis mencatat komisi (default 20%, bisa diubah global atau per affiliate). Beli lewat link sendiri tidak dihitung.
- Admin transfer manual, lalu klik **Bayar > Sudah Saya Transfer** untuk menandai semua komisi affiliate itu lunas.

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

## Bagian produk & video

Tiap produk Excel/Accounting dibagi jadi beberapa **bagian** (tabel `material_categories` dengan `product`). Bagian otomatis muncul di menu samping dan di `/dashboard/excel/<slug>` atau `/dashboard/accounting/<slug>`. Admin bisa nambah/ganti bagian di Admin > Materi & File > Kategori.

Item video: pilih Jenis File **Video**, lalu tempel link YouTube (Unlisted) / Google Drive / Vimeo, atau upload MP4 (maks 50 MB di Supabase gratis). Videonya diputar langsung di web.
