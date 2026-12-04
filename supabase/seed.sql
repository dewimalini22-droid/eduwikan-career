-- =====================================================================
-- EDUWIKAN CAREER — data awal (kategori, daftar dokumen, materi, pertanyaan)
-- Jalankan SETELAH migrasi. Aman dijalankan ulang (on conflict do nothing).
-- File template (DOCX/PPTX/PDF) diunggah lewat Admin > Materi.
-- =====================================================================

insert into public.material_categories (slug, name, description, kind, icon, sort_order) values
  ('cv-ats', 'CV ATS', 'Template CV ramah ATS dalam Bahasa Indonesia, Inggris, dan versi magang.', 'document', 'FileText', 1),
  ('cover-letter', 'Cover Letter', 'Cover letter dan surat lamaran kerja formal.', 'document', 'FileSignature', 2),
  ('email-templates', 'Email Templates', 'Body email lamaran kerja dalam dua bahasa.', 'document', 'Mail', 3),
  ('portfolio', 'Portfolio', 'Template portfolio profesional format PPTX.', 'document', 'Presentation', 4),
  ('career-tools', 'Career Tools', 'Tracker dan checklist pendukung persiapan karier.', 'document', 'ClipboardList', 5),
  ('career-development', 'Career Development', 'Panduan dan materi pengembangan karier.', 'learning', 'GraduationCap', 6)
on conflict (slug) do nothing;

insert into public.career_documents (category_id, title, description, file_type, language, sort_order)
select c.id, d.title, d.description, d.file_type, d.language, d.sort_order
from (values
  ('cv-ats', 'CV ATS Bahasa Indonesia', 'Template CV satu halaman dengan struktur yang mudah dibaca sistem ATS dan rekruter.', 'docx', 'id', 1),
  ('cv-ats', 'CV ATS Bahasa Inggris', 'ATS-friendly resume template for applying to multinational companies.', 'docx', 'en', 2),
  ('cv-ats', 'CV ATS Magang', 'Template CV untuk mahasiswa yang melamar program magang atau internship.', 'docx', 'id', 3),
  ('cover-letter', 'Cover Letter Bahasa Indonesia', 'Cover letter singkat dan meyakinkan untuk melengkapi CV.', 'docx', 'id', 1),
  ('cover-letter', 'Cover Letter Bahasa Inggris', 'Professional cover letter template in English.', 'docx', 'en', 2),
  ('cover-letter', 'Surat Lamaran Kerja Formal', 'Format surat lamaran kerja resmi untuk instansi dan perusahaan.', 'docx', 'id', 3),
  ('email-templates', 'Body Email Lamaran Kerja (2 Bahasa)', 'Contoh isi email lamaran kerja yang sopan dan profesional, Indonesia dan Inggris.', 'docx', 'id-en', 1),
  ('portfolio', 'Template Portfolio PPTX', 'Template presentasi portfolio yang bisa diedit di PowerPoint atau Google Slides.', 'pptx', 'id-en', 1),
  ('career-tools', 'Job Application Tracker (Spreadsheet)', 'Versi spreadsheet untuk mencatat lamaran kerja secara offline.', 'xlsx', 'id', 1),
  ('career-tools', 'To Do List Keterima Kerja', 'Daftar langkah yang perlu dilakukan dari persiapan hingga diterima kerja.', 'pdf', 'id', 2),
  ('career-tools', 'Company Research Checklist', 'Checklist riset perusahaan sebelum melamar dan sebelum interview.', 'pdf', 'id', 3)
) as d(cat, title, description, file_type, language, sort_order)
join public.material_categories c on c.slug = d.cat
where not exists (select 1 from public.career_documents x where x.title = d.title);

insert into public.learning_materials (category_id, slug, title, summary, content, read_minutes, sort_order)
select c.id, m.slug, m.title, m.summary, m.content, m.read_minutes, m.sort_order
from (values
  ('panduan-cv-profesional', 'Panduan Membuat CV Profesional',
   'Struktur, kata kunci, dan kesalahan umum saat menulis CV ATS.',
   E'## Kenapa CV ATS penting?\nBanyak perusahaan memakai Applicant Tracking System untuk menyaring CV sebelum dibaca rekruter. CV yang rapi tapi sulit dibaca mesin bisa langsung tersaring.\n\n## Struktur yang disarankan\n- Data diri singkat: nama, kota, email, nomor HP, LinkedIn.\n- Ringkasan profil 2 sampai 3 kalimat yang sesuai posisi.\n- Pengalaman kerja atau organisasi, urut dari yang terbaru.\n- Pendidikan.\n- Skill teknis dan sertifikasi.\n\n## Tips penting\n- Gunakan kata kunci dari deskripsi lowongan.\n- Tulis pencapaian dengan angka, misalnya "meningkatkan engagement 30%".\n- Hindari tabel, kolom ganda, ikon, dan foto berlebihan.\n- Simpan dalam format PDF kecuali diminta lain.',
   6, 1),
  ('panduan-portfolio', 'Panduan Membuat Portfolio',
   'Cara memilih proyek dan menyusun cerita portfolio yang meyakinkan.',
   E'## Pilih 3 sampai 5 proyek terbaik\nPilih proyek yang paling relevan dengan posisi yang dilamar, bukan semua proyek yang pernah dibuat.\n\n## Ceritakan dengan pola Masalah, Proses, Hasil\n- Masalah: apa tantangannya?\n- Proses: apa peranmu dan langkah yang kamu ambil?\n- Hasil: apa dampaknya, sebaiknya dengan angka.\n\n## Format\n- Gunakan template PPTX Eduwikan agar konsisten.\n- Simpan versi PDF untuk dikirim lewat email.',
   5, 2),
  ('panduan-interview', 'Panduan Menghadapi Interview',
   'Persiapan sebelum, saat, dan sesudah wawancara kerja.',
   E'## Sebelum interview\n- Riset perusahaan: produk, nilai, berita terbaru.\n- Baca ulang deskripsi pekerjaan dan CV kamu sendiri.\n- Siapkan 3 cerita pengalaman dengan metode STAR.\n- Siapkan pertanyaan untuk pewawancara.\n\n## Saat interview\n- Datang atau login 10 menit lebih awal.\n- Jawab dengan struktur, jangan terlalu panjang.\n- Jujur jika tidak tahu, lalu tunjukkan cara berpikirmu.\n\n## Sesudah interview\n- Kirim email terima kasih dalam 24 jam.\n- Catat pertanyaan yang muncul di Job Tracker.',
   6, 3),
  ('star-method', 'STAR Method Guide',
   'Kerangka menjawab pertanyaan behavioral dengan terstruktur.',
   E'## Apa itu STAR?\nSTAR adalah kerangka untuk menjawab pertanyaan berbasis pengalaman seperti "Ceritakan saat kamu menghadapi konflik".\n\n- **S**ituation: gambarkan konteksnya secara singkat.\n- **T**ask: apa tanggung jawab atau target kamu?\n- **A**ction: langkah konkret yang kamu ambil (bagian terpanjang).\n- **R**esult: hasilnya, sebaiknya terukur, dan apa yang kamu pelajari.\n\n## Contoh singkat\nSituation: Saat menjadi ketua panitia seminar, dua minggu sebelum acara pembicara utama membatalkan.\nTask: Saya harus mencari pengganti tanpa mengubah jadwal.\nAction: Saya menghubungi 5 alumni dan dosen, menyiapkan brief singkat, dan mengatur ulang promosi.\nResult: Pembicara pengganti didapat dalam 4 hari dan peserta naik 20% dari target.',
   4, 4),
  ('komunikasi-profesional', 'Tips Komunikasi Profesional',
   'Etika email, chat kerja, dan berbicara di rapat.',
   E'## Email kerja\n- Subjek jelas dan spesifik.\n- Sapaan sopan, isi ringkas, tutup dengan nama lengkap.\n\n## Chat kerja\n- Tulis konteks lengkap dalam satu pesan.\n- Hormati jam kerja.\n\n## Di rapat\n- Siapkan poin sebelum rapat.\n- Dengarkan dulu, lalu sampaikan pendapat dengan data.',
   4, 5),
  ('persiapan-dunia-kerja', 'Persiapan Memasuki Dunia Kerja',
   'Hal-hal yang perlu disiapkan di minggu pertama bekerja.',
   E'## Minggu pertama\n- Pahami struktur tim dan siapa yang bisa ditanya.\n- Catat semua proses dan istilah baru.\n- Tanyakan ekspektasi atasan untuk 30, 60, dan 90 hari.\n\n## Sikap yang dihargai\n- Proaktif bertanya dan menawarkan bantuan.\n- Tepat waktu dan menepati janji.\n- Terbuka terhadap feedback.',
   4, 6)
) as m(slug, title, summary, content, read_minutes, sort_order)
join public.material_categories c on c.slug = 'career-development'
on conflict (slug) do nothing;

insert into public.interview_questions (category, question, sample_answer, tips, sort_order)
select * from (values
  ('hr', 'Ceritakan tentang diri Anda.', 'Saya lulusan Akuntansi yang selama kuliah aktif di organisasi dan magang 6 bulan di bagian finance. Di sana saya terbiasa merekap transaksi harian dan membantu rekonsiliasi bank. Saya tertarik dengan posisi ini karena ingin mengembangkan kemampuan analisis laporan keuangan di perusahaan yang sedang bertumbuh.', 'Gunakan pola: masa lalu (latar belakang), masa kini (skill utama), masa depan (alasan melamar). Maksimal 1 sampai 2 menit.', 1),
  ('hr', 'Apa kelebihan Anda?', 'Kelebihan saya adalah teliti dan terstruktur. Saat magang, saya membuat checklist rekap harian sehingga kesalahan input berkurang dan laporan selalu selesai tepat waktu.', 'Pilih kelebihan yang relevan dengan posisi, lalu buktikan dengan contoh nyata.', 2),
  ('hr', 'Apa kekurangan Anda?', 'Dulu saya sulit menolak permintaan bantuan sehingga pekerjaan sendiri tertunda. Sekarang saya belajar memprioritaskan tugas dengan to do list dan menyampaikan kapasitas saya dengan jujur.', 'Sebutkan kekurangan yang nyata tapi tidak fatal untuk posisi tersebut, dan tunjukkan usaha perbaikannya.', 3),
  ('hr', 'Mengapa Anda tertarik bekerja di perusahaan kami?', 'Saya mengikuti perkembangan perusahaan ini, terutama ekspansi ke layanan digital tahun lalu. Nilai perusahaan tentang inovasi dan pembelajaran sejalan dengan cara saya bekerja.', 'Tunjukkan bahwa kamu sudah riset: sebut produk, nilai, atau berita perusahaan.', 4),
  ('hr', 'Di mana Anda melihat diri Anda 5 tahun lagi?', 'Saya ingin menjadi profesional yang ahli di bidang ini dan dipercaya memegang tanggung jawab yang lebih besar, misalnya memimpin proyek atau tim kecil.', 'Hubungkan rencana kariermu dengan jalur yang realistis di perusahaan tersebut.', 5),
  ('hr', 'Berapa gaji yang Anda harapkan?', 'Berdasarkan riset saya untuk posisi dan lokasi ini, kisaran yang saya harapkan adalah Rp X sampai Rp Y. Namun saya terbuka untuk berdiskusi sesuai paket benefit yang ditawarkan.', 'Riset kisaran gaji pasar dulu. Sebutkan rentang, bukan satu angka.', 6),
  ('hr', 'Kapan Anda bisa mulai bekerja?', 'Saya bisa mulai dalam dua minggu setelah menerima penawaran, karena perlu menyelesaikan serah terima di tempat sebelumnya.', 'Jawab jujur dan profesional. Menghormati kewajiban di tempat lama menunjukkan integritas.', 7),
  ('hr', 'Mengapa kami harus menerima Anda?', 'Saya memiliki pengalaman langsung dengan tugas utama posisi ini, terbiasa bekerja dengan target, dan cepat belajar sistem baru. Saya yakin bisa berkontribusi sejak bulan pertama.', 'Rangkum 2 sampai 3 kecocokan antara kebutuhan lowongan dan kemampuanmu.', 8),
  ('user', 'Jelaskan pengalaman kerja atau proyek yang paling relevan dengan posisi ini.', 'Di proyek akhir kuliah saya membangun dashboard penjualan untuk UMKM. Saya mengolah data 12 bulan di Excel, membuat visualisasi, dan hasilnya dipakai pemilik untuk menentukan stok bulanan.', 'Pilih satu pengalaman, jelaskan peranmu secara spesifik, dan tutup dengan hasil.', 1),
  ('user', 'Tools atau software apa yang Anda kuasai untuk pekerjaan ini?', 'Saya terbiasa menggunakan Excel tingkat lanjut seperti pivot table dan VLOOKUP, Google Sheets, serta dasar-dasar Power BI untuk membuat laporan.', 'Sebutkan tingkat penguasaan dengan jujur dan beri contoh penggunaannya.', 2),
  ('user', 'Bagaimana Anda memprioritaskan pekerjaan ketika banyak deadline?', 'Saya membuat daftar tugas lalu mengelompokkannya berdasarkan urgensi dan dampak. Jika ada bentrok, saya komunikasikan dengan atasan untuk menyepakati prioritas.', 'Tunjukkan sistem yang kamu pakai, bukan hanya "saya bekerja lembur".', 3),
  ('user', 'Apa yang akan Anda lakukan di 90 hari pertama?', 'Bulan pertama saya fokus memahami proses dan tim. Bulan kedua mulai menangani tugas secara mandiri. Bulan ketiga saya ingin memberi usulan perbaikan kecil dari hal yang saya amati.', 'Tunjukkan rencana bertahap: belajar, berkontribusi, lalu memberi perbaikan.', 4),
  ('user', 'Bagaimana Anda memastikan hasil kerja Anda akurat?', 'Saya selalu melakukan pengecekan ulang dengan checklist dan membandingkan dengan sumber data lain sebelum mengirim laporan.', 'Beri contoh metode konkret yang kamu lakukan.', 5),
  ('user', 'Apa pertanyaan Anda untuk kami?', 'Seperti apa ukuran keberhasilan untuk posisi ini dalam 6 bulan pertama? Dan bagaimana tim biasanya berkolaborasi sehari-hari?', 'Selalu siapkan 2 sampai 3 pertanyaan. Hindari langsung bertanya soal gaji di sesi user.', 6),
  ('behavioral', 'Ceritakan saat Anda menghadapi konflik dengan rekan tim.', 'Situation: Dalam proyek kelompok, satu anggota sering terlambat mengirim bagian. Task: Saya bertanggung jawab memastikan laporan selesai tepat waktu. Action: Saya mengajaknya bicara empat mata, ternyata ia kesulitan di bagian analisis, lalu kami membagi ulang tugas. Result: Laporan selesai sehari lebih awal dan nilainya A.', 'Gunakan STAR. Fokus pada penyelesaian, jangan menyalahkan orang lain.', 1),
  ('behavioral', 'Ceritakan saat Anda gagal dan apa yang Anda pelajari.', 'Situation: Saya pernah gagal mencapai target peserta acara kampus. Task: Target 200 peserta. Action: Saya mengevaluasi promosi dan menemukan kami terlambat publikasi. Result: Di acara berikutnya saya membuat timeline promosi 4 minggu dan peserta mencapai 250.', 'Akui kegagalan dengan jujur dan tekankan pembelajaran serta perubahan yang kamu lakukan.', 2),
  ('behavioral', 'Ceritakan saat Anda bekerja di bawah tekanan.', 'Situation: Sistem kasir error saat magang di akhir bulan. Task: Laporan harus tetap selesai hari itu. Action: Saya merekap manual dari struk dan berkoordinasi dengan tim IT. Result: Laporan selesai tepat waktu tanpa selisih.', 'Tunjukkan bahwa kamu tetap tenang dan punya langkah sistematis.', 3),
  ('behavioral', 'Ceritakan saat Anda menunjukkan kepemimpinan.', 'Situation: Ketua tim mendadak sakit menjelang presentasi. Task: Saya mengambil alih koordinasi. Action: Saya membagi ulang tugas dan mengadakan latihan dua kali. Result: Presentasi berjalan lancar dan tim kami terpilih sebagai yang terbaik.', 'Kepemimpinan tidak harus jabatan. Tunjukkan inisiatif dan dampaknya.', 4),
  ('behavioral', 'Ceritakan saat Anda harus belajar hal baru dengan cepat.', 'Situation: Saya ditugaskan memakai software akuntansi baru di hari kedua magang. Task: Menginput data minggu itu. Action: Saya belajar dari video tutorial dan membuat catatan langkah. Result: Dalam tiga hari saya bisa menginput mandiri dan catatan saya dipakai anak magang berikutnya.', 'Tunjukkan cara belajarmu yang terstruktur.', 5),
  ('fresh_graduate', 'Anda belum punya pengalaman kerja. Mengapa kami harus memilih Anda?', 'Meski belum bekerja penuh waktu, saya punya pengalaman magang dan organisasi yang melatih skill yang dibutuhkan posisi ini, seperti analisis data dan komunikasi. Saya juga cepat belajar dan siap berkembang bersama perusahaan.', 'Ubah pengalaman organisasi, magang, proyek kuliah, atau freelance menjadi bukti kemampuan.', 1),
  ('fresh_graduate', 'Apa pencapaian terbesar Anda selama kuliah?', 'Saya memimpin tim lomba business plan tingkat nasional dan meraih juara 2 dari 80 tim.', 'Pilih pencapaian yang menunjukkan skill relevan dan beri konteks angkanya.', 2),
  ('fresh_graduate', 'Mengapa IPK Anda tidak terlalu tinggi?', 'Selama kuliah saya membagi waktu dengan organisasi dan kerja paruh waktu. Dari situ saya mendapat pengalaman praktis yang menurut saya sama pentingnya, dan nilai saya di mata kuliah inti tetap baik.', 'Jangan defensif. Jelaskan konteks dan tunjukkan kelebihan lain.', 3),
  ('fresh_graduate', 'Apa yang Anda ketahui tentang posisi ini?', 'Posisi ini bertanggung jawab atas pengelolaan data penjualan dan pembuatan laporan rutin untuk manajemen. Itu sesuai dengan skill Excel dan analisis yang saya latih selama kuliah.', 'Baca deskripsi pekerjaan dengan teliti dan rangkum dengan bahasamu sendiri.', 4),
  ('fresh_graduate', 'Apakah Anda bersedia ditempatkan di luar kota?', 'Saya bersedia, karena saya melihatnya sebagai kesempatan belajar dan berkembang lebih cepat.', 'Jawab jujur. Jika ada batasan, sampaikan dengan sopan dan beri alternatif.', 5),
  ('internship', 'Mengapa Anda ingin magang di perusahaan ini?', 'Saya ingin belajar langsung dari tim yang sudah berpengalaman di industri ini dan menerapkan teori dari kuliah ke pekerjaan nyata.', 'Hubungkan dengan jurusan dan tujuan belajarmu.', 1),
  ('internship', 'Apa yang ingin Anda pelajari selama magang?', 'Saya ingin memahami alur kerja tim secara nyata, meningkatkan kemampuan analisis data, dan belajar berkomunikasi secara profesional.', 'Sebutkan 2 sampai 3 tujuan belajar yang spesifik.', 2),
  ('internship', 'Bagaimana Anda membagi waktu antara kuliah dan magang?', 'Saya menyusun jadwal mingguan dan sudah mengatur mata kuliah agar tidak bentrok dengan jam magang.', 'Tunjukkan bahwa kamu sudah memikirkan komitmen waktunya.', 3),
  ('internship', 'Kontribusi apa yang bisa Anda berikan sebagai anak magang?', 'Saya bisa membantu pekerjaan administratif dan riset dengan cepat, serta membawa ide segar dari sudut pandang mahasiswa.', 'Bersikap realistis dan antusias.', 4),
  ('sulit', 'Mengapa Anda keluar dari pekerjaan sebelumnya?', 'Saya sangat menghargai pengalaman di sana, namun saya mencari kesempatan untuk berkembang di bidang yang lebih sesuai dengan tujuan karier saya.', 'Jangan menjelekkan perusahaan lama. Fokus pada tujuan ke depan.', 1),
  ('sulit', 'Mengapa ada jeda kosong di CV Anda?', 'Selama periode itu saya fokus mengikuti kursus dan sertifikasi untuk menyiapkan diri pindah bidang, serta mengerjakan beberapa proyek freelance.', 'Jujur, singkat, dan tunjukkan hal produktif yang kamu lakukan.', 2),
  ('sulit', 'Apakah Anda sedang melamar di perusahaan lain?', 'Ya, saya sedang menjalani beberapa proses. Namun perusahaan ini menjadi prioritas saya karena kecocokan posisi dan nilainya.', 'Jujur itu wajar. Tunjukkan bahwa perusahaan ini prioritas.', 3),
  ('sulit', 'Bagaimana jika Anda tidak setuju dengan keputusan atasan?', 'Saya akan menyampaikan pendapat secara pribadi dengan data pendukung. Jika keputusan tetap diambil, saya akan menjalankannya dengan sebaik mungkin.', 'Tunjukkan bahwa kamu berani berpendapat tapi tetap profesional.', 4)
) as q(category, question, sample_answer, tips, sort_order)
where not exists (select 1 from public.interview_questions x where x.question = q.question);

-- ---------------------------------------------------------------------
-- JADIKAN ADMIN PERTAMA
-- Daftar dulu lewat halaman /register, lalu jalankan (ganti email):
--
-- update public.user_roles set role = 'admin'
--   where user_id = (select id from auth.users where email = 'email-admin@contoh.com');
-- ---------------------------------------------------------------------
