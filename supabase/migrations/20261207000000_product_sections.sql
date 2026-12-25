-- =====================================================================
-- EDUWIKAN — bagian-bagian (section) per produk Excel & Accounting
-- + dukungan item video di materi dokumen.
-- Jalankan SETELAH 20261205000000_products.sql, seed_products.sql,
-- dan 20261206000000_affiliates.sql. Aman dijalankan ulang.
-- =====================================================================

-- 1. file_type boleh 'video'
do $$
declare r record;
begin
  for r in
    select con.conname from pg_constraint con
    join pg_class t on t.oid = con.conrelid
    where t.relname = 'career_documents' and t.relnamespace = 'public'::regnamespace
      and con.contype = 'c' and pg_get_constraintdef(con.oid) ilike '%file_type%'
  loop
    execute format('alter table public.career_documents drop constraint %I', r.conname);
  end loop;
end $$;
alter table public.career_documents add constraint career_documents_file_type_check
  check (file_type in ('docx', 'pdf', 'pptx', 'xlsx', 'gdocs', 'link', 'video'));

-- 2. Bagian-bagian produk (urutan = urutan di menu samping)
insert into public.material_categories (slug, name, description, kind, icon, sort_order, product) values
  -- Excel & Template Admin
  ('excel-modul',         'Modul Excel',                 'Belajar Excel pelan-pelan, dari kenalan sama sel sampai bikin dashboard.', 'learning', 'GraduationCap', 10, 'excel'),
  ('excel-modul-admin',   'Modul Admin',                 'Praktik kerjaan admin kantor pakai Excel: absensi, stok, laporan.',  'learning', 'Briefcase',     11, 'excel'),
  ('excel-video-rumus',   'Video Excel Rumus dari 0',    'Nonton dan praktik rumus Excel dari yang paling dasar.',             'document', 'PlayCircle',    12, 'excel'),
  ('excel-video-tes',     'Video Excel Tes Admin',       'Pembahasan soal tes Excel yang sering keluar pas rekrutmen admin.',  'document', 'PlayCircle',    13, 'excel'),
  ('excel-file',          'Template Admin',              'Template kerja admin yang tinggal dipakai.',                         'document', 'FileSpreadsheet', 14, 'excel'),
  ('excel-sertifikat',    'Ikuti Sertifikat Tes Excel',  'Uji kemampuan Excel kamu dan dapetin sertifikatnya.',                'document', 'Award',         15, 'excel'),
  -- Accounting & Template Laporan Keuangan
  ('akuntansi-jasa',       'Modul Akuntansi Jasa',       'Siklus akuntansi perusahaan jasa dari jurnal sampai laporan.',       'learning', 'GraduationCap', 20, 'accounting'),
  ('akuntansi-dagang',     'Modul Akuntansi Dagang',     'Pembelian, penjualan, persediaan, dan HPP perusahaan dagang.',       'learning', 'GraduationCap', 21, 'accounting'),
  ('akuntansi-manufaktur', 'Modul Akuntansi Manufaktur', 'Biaya bahan baku, tenaga kerja, overhead, dan harga pokok produksi.', 'learning', 'GraduationCap', 22, 'accounting'),
  ('latihan-jasa',         'Analisis Latihan Jurnal Akuntansi Jasa', 'Soal latihan jurnal perusahaan jasa lengkap dengan pembahasannya.', 'document', 'ClipboardCheck', 23, 'accounting'),
  ('latihan-dagang',       'Analisis Latihan Akuntansi Dagang',      'Soal latihan akuntansi dagang lengkap dengan pembahasannya.',       'document', 'ClipboardCheck', 24, 'accounting'),
  ('latihan-manufaktur',   'Analisis Latihan Akuntansi Manufaktur',  'Soal latihan akuntansi manufaktur lengkap dengan pembahasannya.',   'document', 'ClipboardCheck', 25, 'accounting'),
  ('accounting-template',  'Template Laporan Keuangan & UMKM', 'Template jurnal sampai laporan keuangan yang udah otomatis.',  'document', 'FileSpreadsheet', 26, 'accounting')
on conflict (slug) do update set
  name = excluded.name, description = excluded.description, kind = excluded.kind,
  icon = excluded.icon, sort_order = excluded.sort_order, product = excluded.product;

-- 3. Pindahkan isi lama ke bagian yang pas
update public.learning_materials set category_id = (select id from public.material_categories where slug = 'excel-modul-admin'), sort_order = 1,
  title = 'Studi Kasus: Rekap Absensi Karyawan'
  where slug = 'excel-6-studi-kasus';
update public.learning_materials set category_id = (select id from public.material_categories where slug = 'akuntansi-jasa')
  where category_id = (select id from public.material_categories where slug = 'accounting-modul');
delete from public.material_categories c where c.slug = 'accounting-modul'
  and not exists (select 1 from public.learning_materials m where m.category_id = c.id)
  and not exists (select 1 from public.career_documents d where d.category_id = c.id);

-- 4. Isi contoh (judul aja; link/file diisi admin lewat Admin > Materi & File)
insert into public.career_documents (category_id, title, description, file_type, language, sort_order)
select c.id, d.title, d.description, d.file_type, 'id', d.sort_order
from (values
  ('excel-video-rumus', 'Video 1: Kenalan Sama Excel & Rumus Pertama', 'Mulai dari nol: sel, kolom, baris, dan rumus penjumlahan.', 'video', 1),
  ('excel-video-rumus', 'Video 2: SUM, AVERAGE, COUNT', 'Rumus hitung paling kepake di kerjaan sehari-hari.', 'video', 2),
  ('excel-video-rumus', 'Video 3: IF dan Logika Sederhana', 'Bikin Excel bisa ngambil keputusan sendiri.', 'video', 3),
  ('excel-video-rumus', 'Video 4: VLOOKUP & XLOOKUP', 'Ambil data dari tabel lain tanpa nyari manual.', 'video', 4),
  ('excel-video-tes',   'Pembahasan Soal Tes Excel Admin Part 1', 'Soal tes yang sering keluar: rumus dasar dan format data.', 'video', 1),
  ('excel-video-tes',   'Pembahasan Soal Tes Excel Admin Part 2', 'Soal tes lanjutan: lookup, pivot, dan rekap data.', 'video', 2),
  ('excel-sertifikat',  'Daftar Tes Sertifikat Excel', 'Klik buat mulai tes. Lulus = dapet sertifikat buat CV kamu.', 'link', 1),
  ('latihan-jasa',      'Soal & Pembahasan Jurnal Perusahaan Jasa', 'Latihan jurnal umum sampai laporan keuangan perusahaan jasa.', 'xlsx', 1),
  ('latihan-dagang',    'Soal & Pembahasan Akuntansi Dagang', 'Latihan jurnal pembelian, penjualan, dan HPP.', 'xlsx', 1),
  ('latihan-manufaktur','Soal & Pembahasan Akuntansi Manufaktur', 'Latihan harga pokok produksi dan laporan manufaktur.', 'xlsx', 1)
) as d(cat, title, description, file_type, sort_order)
join public.material_categories c on c.slug = d.cat
where not exists (select 1 from public.career_documents x where x.title = d.title);

-- 5. Modul pembuka buat bagian akuntansi yang masih kosong
insert into public.learning_materials (category_id, slug, title, summary, content, read_minutes, sort_order)
select c.id, m.slug, m.title, m.summary, m.content, m.read_minutes, m.sort_order
from (values
  ('akuntansi-dagang', 'dagang-1-pengenalan', 'Pengenalan Akuntansi Perusahaan Dagang',
   'Bedanya perusahaan dagang sama jasa, plus akun-akun khususnya.',
   E'## Perusahaan dagang itu apa?\nUsaha yang beli barang jadi, terus dijual lagi tanpa diolah. Contohnya toko kelontong, minimarket, distributor.\n\n## Akun khusus dagang\n- **Pembelian** dan **Retur Pembelian**\n- **Penjualan** dan **Retur Penjualan**\n- **Persediaan Barang Dagang**\n- **Harga Pokok Penjualan (HPP)**\n\n## Rumus HPP\n`HPP = Persediaan Awal + Pembelian Bersih - Persediaan Akhir`\n\n## Latihan\nBuka bagian **Analisis Latihan Akuntansi Dagang** buat soal dan pembahasannya.',
   7, 1),
  ('akuntansi-manufaktur', 'manufaktur-1-pengenalan', 'Pengenalan Akuntansi Manufaktur',
   'Gimana pabrik ngitung biaya produksi dari bahan mentah sampai barang jadi.',
   E'## Perusahaan manufaktur itu apa?\nUsaha yang ngolah bahan baku jadi barang jadi. Contohnya pabrik roti, konveksi, mebel.\n\n## Tiga unsur biaya produksi\n- **Bahan Baku Langsung**\n- **Tenaga Kerja Langsung**\n- **Biaya Overhead Pabrik** (listrik pabrik, penyusutan mesin, dll)\n\n## Rumus dasar\n`Harga Pokok Produksi = BBB + BTKL + BOP + Persediaan BDP Awal - Persediaan BDP Akhir`\n\n## Latihan\nBuka bagian **Analisis Latihan Akuntansi Manufaktur** buat soal dan pembahasannya.',
   8, 1)
) as m(cat, slug, title, summary, content, read_minutes, sort_order)
join public.material_categories c on c.slug = m.cat
on conflict (slug) do nothing;
