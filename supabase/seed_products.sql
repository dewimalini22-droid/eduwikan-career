-- =====================================================================
-- EDUWIKAN — konten awal produk Excel & Accounting
-- Jalankan SETELAH migrasi 20261205000000_products.sql. Aman dijalankan ulang.
-- File template (XLSX) diunggah lewat Admin > Materi.
-- Bagian-bagian lengkap (video, sertifikat, latihan) ada di migrasi 20261207000000_product_sections.sql.
-- =====================================================================

insert into public.material_categories (slug, name, description, kind, icon, sort_order, product) values
  ('excel-modul', 'Modul Excel', 'Belajar Excel pelan-pelan, dari kenalan sama sel sampai bikin dashboard.', 'learning', 'GraduationCap', 10, 'excel'),
  ('excel-file', 'Template Admin', 'Template kerja admin yang tinggal dipakai.', 'document', 'FileSpreadsheet', 11, 'excel'),
  ('akuntansi-jasa', 'Modul Akuntansi Jasa', 'Siklus akuntansi perusahaan jasa dari jurnal sampai laporan.', 'learning', 'GraduationCap', 20, 'accounting'),
  ('accounting-template', 'Template Laporan Keuangan & UMKM', 'Template jurnal sampai laporan keuangan yang udah otomatis.', 'document', 'FileSpreadsheet', 21, 'accounting')
on conflict (slug) do nothing;

insert into public.career_documents (category_id, title, description, file_type, language, sort_order)
select c.id, d.title, d.description, d.file_type, d.language, d.sort_order
from (values
  ('excel-file', 'File Latihan Modul 1-6', 'Satu file berisi sheet latihan buat tiap modul. Kerjain sambil baca modulnya ya.', 'xlsx', 'id', 1),
  ('excel-file', 'Template Rekap Absensi Karyawan', 'Rekap hadir, izin, sakit, dan cuti per bulan, totalnya otomatis.', 'xlsx', 'id', 2),
  ('excel-file', 'Template Data Stok Barang', 'Catat barang masuk dan keluar, sisa stok langsung kehitung.', 'xlsx', 'id', 3),
  ('excel-file', 'Cheat Sheet Shortcut Excel', 'Kumpulan shortcut paling kepake buat kerja admin.', 'pdf', 'id', 4),
  ('accounting-template', 'Template Jurnal Umum Otomatis', 'Input transaksi sekali, langsung kebawa ke buku besar.', 'xlsx', 'id', 1),
  ('accounting-template', 'Template Laporan Laba Rugi', 'Laporan laba rugi bulanan yang ngisi sendiri dari jurnal.', 'xlsx', 'id', 2),
  ('accounting-template', 'Template Neraca', 'Neraca otomatis lengkap dengan cek balance.', 'xlsx', 'id', 3),
  ('accounting-template', 'Template Arus Kas UMKM', 'Pantau uang masuk dan keluar usaha per minggu dan per bulan.', 'xlsx', 'id', 4),
  ('accounting-template', 'Template Invoice & Piutang', 'Bikin invoice dan pantau siapa aja yang belum bayar.', 'xlsx', 'id', 5)
) as d(cat, title, description, file_type, language, sort_order)
join public.material_categories c on c.slug = d.cat
where not exists (select 1 from public.career_documents x where x.title = d.title);

insert into public.learning_materials (category_id, slug, title, summary, content, read_minutes, sort_order)
select c.id, m.slug, m.title, m.summary, m.content, m.read_minutes, m.sort_order
from (values
  ('excel-modul', 'excel-1-kenalan', 'Modul 1: Kenalan Sama Excel',
   'Sel, baris, kolom, sheet, dan cara gerak cepat di Excel.',
   E'## Excel itu apa sih?\nExcel itu kayak buku kotak-kotak raksasa. Tiap kotak namanya **sel**, dan tiap sel punya alamat, misalnya `A1` (kolom A, baris 1).\n\n## Istilah yang wajib tahu\n- **Kolom**: huruf di atas (A, B, C...).\n- **Baris**: angka di kiri (1, 2, 3...).\n- **Sheet**: halaman di bawah. Satu file bisa punya banyak sheet.\n- **Range**: kumpulan sel, misalnya `A1:C10`.\n\n## Gerak cepat\n- `Ctrl + Panah` buat loncat ke ujung data.\n- `Ctrl + Shift + Panah` buat blok data sekaligus.\n- `Ctrl + Home` buat balik ke `A1`.\n\n## Latihan\nBuka file latihan, sheet **Modul 1**, terus coba ketik daftar 10 nama teman beserta kotanya.',
   5, 1),
  ('excel-modul', 'excel-2-rumus-dasar', 'Modul 2: Rumus Dasar yang Paling Kepake',
   'SUM, AVERAGE, MIN, MAX, COUNT, dan cara nulis rumus.',
   E'## Semua rumus diawali tanda =\nKetik `=` dulu, baru rumusnya. Contoh: `=5+3`.\n\n## Rumus wajib\n- `=SUM(B2:B10)` buat jumlahin angka.\n- `=AVERAGE(B2:B10)` buat rata-rata.\n- `=MIN()` dan `=MAX()` buat nilai terkecil dan terbesar.\n- `=COUNT()` buat ngitung berapa sel yang isinya angka.\n- `=COUNTA()` buat ngitung sel yang nggak kosong.\n\n## Tips\nKlik dua kali kotak kecil di pojok kanan bawah sel (fill handle) biar rumusnya kecopy ke bawah otomatis.\n\n## Latihan\nDi sheet **Modul 2**, hitung total dan rata-rata penjualan per bulan.',
   6, 2),
  ('excel-modul', 'excel-3-if', 'Modul 3: IF, Biar Excel Bisa Mikir',
   'Bikin keputusan otomatis pakai IF, AND, OR.',
   E'## Cara kerja IF\n`=IF(syarat; kalau_benar; kalau_salah)`\n\nContoh: `=IF(C2>=75; "Lulus"; "Remedial")`\n\n> Catatan: di Excel bahasa Indonesia pemisahnya titik koma (;). Di Excel bahasa Inggris pakai koma (,).\n\n## Gabung sama AND / OR\n- `=IF(AND(C2>=75; D2>=75); "Lulus"; "Belum")`\n- `=IF(OR(E2="Izin"; E2="Sakit"); "Tidak hadir"; "Hadir")`\n\n## Latihan\nDi sheet **Modul 3**, kasih status "Target tercapai" kalau penjualan di atas 10 juta.',
   7, 3),
  ('excel-modul', 'excel-4-lookup', 'Modul 4: VLOOKUP & XLOOKUP',
   'Ambil data dari tabel lain tanpa nyari manual.',
   E'## Kapan dipakai?\nPas kamu punya kode barang dan butuh nama atau harganya dari tabel lain.\n\n## VLOOKUP\n`=VLOOKUP(nilai_dicari; tabel; nomor_kolom; FALSE)`\n\nContoh: `=VLOOKUP(A2; Produk!A:C; 3; FALSE)`\n\n## XLOOKUP (lebih gampang)\n`=XLOOKUP(A2; Produk!A:A; Produk!C:C; "Tidak ada")`\n\n## Kesalahan umum\n- Lupa `FALSE` di VLOOKUP, jadinya hasil ngaco.\n- Ada spasi nyelip di data. Bersihin pakai `=TRIM()`.\n\n## Latihan\nDi sheet **Modul 4**, isi harga barang otomatis dari tabel master.',
   8, 4),
  ('excel-modul', 'excel-5-pivot', 'Modul 5: Pivot Table Anti Pusing',
   'Ringkas ribuan baris data cuma dengan drag & drop.',
   E'## Pivot Table itu apa?\nAlat buat ngeringkas data gede jadi tabel ringkas. Misalnya total penjualan per sales per bulan.\n\n## Langkahnya\n1. Klik salah satu sel di data kamu.\n2. **Insert > PivotTable > OK**.\n3. Tarik kolom ke area **Rows**, **Columns**, dan **Values**.\n\n## Tips\n- Data harus punya judul kolom dan nggak boleh ada baris kosong di tengah.\n- Data berubah? Klik kanan pivot, pilih **Refresh**.\n\n## Latihan\nDi sheet **Modul 5**, bikin rekap total penjualan per kota.',
   7, 5),
  ('excel-modul', 'excel-6-studi-kasus', 'Modul 6: Studi Kasus Kerjaan Admin',
   'Gabungin semua rumus buat rekap absensi dan laporan bulanan.',
   E'## Kasusnya\nKamu admin kantor dan diminta bikin rekap absensi 20 karyawan sebulan.\n\n## Yang dipakai\n- `COUNTIF` buat ngitung hadir, izin, sakit.\n- `IF` buat kasih status "Perlu dicek" kalau absen lebih dari 3 hari.\n- **Conditional Formatting** biar yang bermasalah langsung kelihatan merah.\n- **Pivot Table** buat rekap per divisi.\n\n## Contoh rumus\n`=COUNTIF(C2:AF2; "H")` buat total hadir.\n\n## Latihan\nPakai template **Rekap Absensi Karyawan**, terus isi datanya sendiri.',
   10, 6),
  ('akuntansi-jasa', 'akuntansi-1-dasar', 'Dasar Pencatatan Keuangan Usaha',
   'Kenapa uang usaha dan uang pribadi wajib dipisah, plus istilah-istilah dasar.',
   E'## Aturan nomor satu\nPisahin uang usaha sama uang pribadi. Kalau kecampur, kamu nggak bakal tahu usahamu untung atau rugi.\n\n## Istilah dasar\n- **Aset**: yang kamu punya (kas, stok, peralatan).\n- **Kewajiban**: utang.\n- **Modal**: uang pemilik yang ditanam di usaha.\n- **Pendapatan**: uang masuk dari jualan.\n- **Beban**: biaya buat jalanin usaha.\n\n## Rumus sakti\n`Aset = Kewajiban + Modal`\n\nKalau neraca kamu nggak balance, berarti ada yang salah catat.',
   6, 1),
  ('akuntansi-jasa', 'akuntansi-2-jurnal', 'Cara Isi Jurnal Umum (Debit & Kredit)',
   'Debit-kredit dijelasin pakai contoh transaksi sehari-hari.',
   E'## Debit dan kredit itu apa?\nTiap transaksi dicatat di dua sisi: **debit** dan **kredit**. Totalnya harus sama.\n\n## Contekan cepat\n- Aset dan beban **bertambah di debit**.\n- Kewajiban, modal, dan pendapatan **bertambah di kredit**.\n\n## Contoh\nJualan tunai Rp500.000:\n- Debit **Kas** 500.000\n- Kredit **Pendapatan** 500.000\n\nBayar listrik Rp200.000:\n- Debit **Beban Listrik** 200.000\n- Kredit **Kas** 200.000\n\n## Pakai template\nDi **Template Jurnal Umum Otomatis**, kamu cukup pilih akun dari dropdown dan isi nominal. Buku besarnya keisi sendiri.',
   8, 2),
  ('akuntansi-jasa', 'akuntansi-3-laporan', 'Baca Laporan Laba Rugi & Neraca',
   'Biar kamu ngerti kondisi usaha cuma dari 2 laporan.',
   E'## Laporan Laba Rugi\nNunjukin untung atau rugi dalam satu periode.\n\n`Laba = Pendapatan - Beban`\n\n## Neraca\nFoto kondisi usaha di satu tanggal: punya apa aja, utangnya berapa, modalnya berapa.\n\n## Yang perlu kamu cek tiap bulan\n- Pendapatan naik atau turun?\n- Beban apa yang paling gede?\n- Kas cukup buat operasional 3 bulan ke depan?\n\nSemua angka ini otomatis muncul di template kalau jurnalnya diisi rutin.',
   7, 3),
  ('akuntansi-jasa', 'akuntansi-4-arus-kas', 'Ngatur Arus Kas UMKM',
   'Untung di atas kertas tapi kok uangnya nggak ada? Ini jawabannya.',
   E'## Untung belum tentu ada uangnya\nBisa aja kamu untung, tapi uangnya masih nyangkut di piutang atau stok.\n\n## Tips biar kas sehat\n- Tagih piutang tepat waktu. Pakai **Template Invoice & Piutang**.\n- Jangan stok barang kebanyakan.\n- Sisihin dana darurat usaha minimal 3 bulan biaya operasional.\n- Gaji diri sendiri secara tetap, jangan ambil uang usaha seenaknya.\n\n## Pakai template\nIsi **Template Arus Kas UMKM** tiap minggu. Kalau saldo diprediksi minus, kamu bisa siap-siap dari jauh hari.',
   6, 4)
) as m(cat, slug, title, summary, content, read_minutes, sort_order)
join public.material_categories c on c.slug = m.cat
on conflict (slug) do nothing;
