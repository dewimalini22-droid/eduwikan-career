-- =====================================================================
-- EDUWIKAN — Modul Excel sampai bikin dashboard (Modul 6)
-- Jalankan SETELAH 20261207000000_product_sections.sql. Aman dijalankan ulang.
-- =====================================================================
update public.material_categories
  set description = 'Belajar Excel pelan-pelan, dari kenalan sama sel sampai bikin dashboard.'
  where slug = 'excel-modul';

insert into public.learning_materials (category_id, slug, title, summary, content, read_minutes, sort_order)
select c.id, 'excel-6-dashboard', 'Modul 6: Bikin Dashboard Excel',
  'Gabungin rumus, Pivot Table, dan grafik jadi satu halaman laporan yang interaktif.',
  E'## Dashboard itu apa?\nSatu halaman yang nunjukin angka penting sekaligus, jadi atasan kamu nggak perlu buka data mentahnya. Contohnya total penjualan, grafik per bulan, dan produk paling laris.\n\n## Siapin 3 sheet\n- **Data**: data mentah kamu.\n- **Pivot**: semua Pivot Table dikumpulin di sini.\n- **Dashboard**: halaman yang dilihat orang.\n\n## Langkah 1: rapiin datanya\nKlik salah satu sel di sheet Data, terus tekan **Ctrl + T** biar jadi Table. Kalau nanti ada baris baru, Pivot Table kamu tetap ngebaca semuanya setelah di-refresh.\n\n## Langkah 2: bikin Pivot Table\nPakai cara dari Modul 5. Bikin 3 pivot di sheet Pivot:\n- Total penjualan per bulan\n- Total penjualan per kota\n- Total penjualan per produk\n\n## Langkah 3: ubah jadi grafik\nKlik pivotnya, pilih **PivotTable Analyze > PivotChart**. Terus potong (Ctrl + X) dan tempel ke sheet Dashboard.\n- Perkembangan per bulan: pakai grafik garis.\n- Perbandingan kota atau produk: pakai grafik batang.\n\n## Langkah 4: pasang angka utama\nDi bagian atas Dashboard, tulis 3 angka yang paling penting pakai rumus. Misalnya total penjualan pakai SUM dan rata-rata per transaksi pakai AVERAGE. Bikin angkanya besar biar langsung kelihatan.\n\n## Langkah 5: tambah tombol filter\nKlik salah satu Pivot Table, pilih **PivotTable Analyze > Insert Slicer**, terus centang **Kota**. Biar semua grafik ikut berubah, klik kanan slicer, pilih **Report Connections**, dan centang semua pivotnya.\n\n## Langkah 6: rapiin tampilannya\n- Matiin garis kotak lewat **View > Gridlines**.\n- Pakai 2 atau 3 warna aja.\n- Kasih judul yang jelas di tiap grafik.\n\n## Data berubah?\nKlik **Data > Refresh All**, dashboard kamu langsung ke-update.\n\n## Latihan\nPakai rekap penjualan dari Modul 5, terus bikin dashboard berisi 3 angka utama, 2 grafik, dan 1 slicer.',
  12, 6
from public.material_categories c where c.slug = 'excel-modul'
on conflict (slug) do nothing;
