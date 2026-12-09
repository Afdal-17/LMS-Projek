Dokumentasi Screens Karyawan — Corporate LMS

File ini menjelaskan isi screens-karyawan.zip, yaitu 13 layar desain final untuk role Employee (karyawan). Dokumen ini dipakai tim frontend (Next.js + TypeScript + Tailwind, sesuai PRD Bagian 12.1) sebagai acuan saat membangun halaman.

Sumber desain
File: UI&UX/Karyawan.zip (repo Afdal-17/LMS-Projek, branch main setelah merge)
Isi: 13 folder layar, masing-masing berisi Desktop.png (1440 × 900).
Pemakaian: buka zip untuk melihat referensi visual. Jika ingin dipakai di kode, ekstrak ke UI&UX/screens/ dan ikuti nama folder di tabel bawah.
Cakupan: Karyawan.zip untuk role Employee (13 layar). Manager.zip untuk role Manager (11 layar), disimpan terpisah supaya tim frontend bisa membedakan role.
Sumber tunggal: jika ada perubahan desain, Karyawan.zip diganti dengan versi baru, dan dokumen ini diperbarui di commit yang sama. Frontend selalu mengacu ke versi yang ada di repo, bukan ke file di komputer masing-masing.
Isi zip

Setiap folder di dalam zip berisi Desktop.png (1440 × 900).

No	Folder (di zip)	Nama folder yang disarankan (screens/)	Route yang diusulkan	Menu sidebar aktif
1	Login	login	/login	— (tanpa sidebar)
2	Dashboard	dashboard	/dashboard	Dashboard
3	Pembelajaran Saya	pembelajaran-saya	/learning	Pembelajaran Saya
4	Pembelajaran Wajib	pembelajaran-wajib	/learning/mandatory	Pembelajaran Wajib
5	Pembelajaran Opsional	pembelajaran-opsional	/learning/optional	Pembelajaran Opsional
6	Jalur Belajar	jalur-belajar	/learning-path	Jalur Belajarf v
7	Pustaka SOP	pustaka-sop	/sop	Pustaka SOP
8	Video Tutorial	video-tutorial	/videos	Video Tutorial
9	Asesmen	asesmen	/assessments	Asesmen
10	Kompetensi Saya	kompetensi-saya	/competencies	Kompetensi Saya
11	Sertifikat	sertifikat	/certificates	Sertifikat
12	Riwayat	riwayat	/history	Riwayat
13	Profil & Preferensi	profil-preferensi	/profile	Profil & Preferensi

Catatan: Login tidak punya header dan sidebar, karena layoutnya split screen. Nama folder di kolom ketiga mengikuti huruf kecil dan tanda hubung, supaya aman dipakai di kode dan URL.

Struktur layout
Sidebar: lebar 232 px, latar navy #142B4A, tinggi penuh. 12 menu dengan urutan: Dashboard, Pembelajaran Saya, Pembelajaran Wajib, Pembelajaran Opsional, Jalur Belajar, Pustaka SOP, Video Tutorial, Asesmen, Kompetensi Saya, Sertifikat, Riwayat, Profil & Preferensi. Item aktif berlatar #1E3A5F. Footer berisi nama dan jabatan pengguna.
Header: tinggi 56 px, garis bawah 1 px #E5E7EB. Kiri: judul halaman (Heading/24). Kanan: language switch ID/EN (Label/12, ID aktif dengan garis bawah) dan avatar RW (32 px, lingkaran, latar #F3F4F6).
Main: padding 32 px di semua sisi, gap 24 px antar bagian.
Subjudul: baris pertama di konten, Body/14, #6B7280. Judul tidak diulang di konten.
Tipografi

Skala yang dipakai: 12, 14, 16, 20, 24. Tidak ada ukuran di luar skala ini.

Pemakaian	Style	Ukuran / line height
Judul halaman (header)	Heading/24 semibold	24 / 32
Judul bagian	Heading/16 semibold	16 / 24
Teks isi, subjudul	Body/14	14 / 20
Label tabel, meta	Label/12 medium	12 / 18
Label tebal	Label/14 bold	14 / 20
Warna
Token	Nilai	Pemakaian
text.primary	#111827	Judul, isi tabel
text.secondary	#6B7280	Subjudul, label, meta
text.disabled	#9CA3AF	Item terkunci
brand.navy	#142B4A	Sidebar, progress bar
brand.sidebar	#1E3A5F	Item sidebar aktif
action.link	#2563EB	Aksi di baris tabel (teks biru)
surface.selected	#EAF1FC	Langkah yang sedang berjalan
border.default	#E5E7EB	Garis pemisah, garis header
status.neutralBg	#F3F4F6	Chip netral, avatar, info bar
status.success	text #15803D, bg #DCFCE7	Selesai, Lulus, Aktif, Terpenuhi
status.warning	text #B45309, bg #FEF3C7	Berjalan, Kesenjangan, Segera berakhir
status.error	text #B91C1C, bg #FEE2E2	Terlambat, Tidak lulus
Komponen
Chip status: Label/12 medium, radius 4, padding 2 8.
Success: Selesai, Lulus, Aktif, Terpenuhi
Warning: Berjalan, Kesenjangan, Segera berakhir
Error: Terlambat, Tidak lulus (hanya untuk asesmen)
Neutral: Wajib, Opsional, Dikonfirmasi, Belum dinilai, Terkunci
Aksi di baris tabel: teks biru #2563EB, 14 px, tanpa latar dan tanpa border (Button/Text).
Tombol utama navy: hanya untuk aksi utama halaman (misalnya Masuk, Kirim).
Tabel: tanpa kartu luar, garis pemisah 1 px #E5E7EB, lebar kolom tetap dan sama di setiap baris.
Progress bar: tinggi 4 px, isi #142B4A, track #E5E7EB.
Kartu video (Video Tutorial): thumbnail 16:9, radius 4, ikon play lingkaran navy 40×40 dengan segitiga putih di tengah.
Aturan visual
Flat: tanpa bayangan, gradien, emoji, atau warna dengan opacity.
Radius 4 untuk elemen kecil, 6 untuk panel.
Status selalu disertai teks, tidak hanya warna.
Bahasa Indonesia. Layar English belum dibuat.
Keputusan yang perlu dikonfirmasi pembimbing
Pembelajaran Saya menampilkan semua pembelajaran (wajib dan opsional) dengan chip. Pembelajaran Wajib dan Opsional sebagai daftar terfilter tanpa chip.
Metode login: desain menampilkan SSO sebagai jalur utama dan email/kata sandi sebagai opsi. PRD hanya menyebut identitas perusahaan (FR-AUTH-001).
Profil & Preferensi ada di sidebar, sesuai sitemap PRD. Keluar ada di halaman profil, bukan di header.
Data sertifikat segera berakhir: K3 Gudang (Dashboard) atau Keamanan Informasi Dasar (Sertifikat). Belum disamakan.
Riwayat asesmen hanya di menu Riwayat, tidak ada tab di halaman Asesmen.
Role Manager

File: UI&UX/Manager.zip. Isinya 11 file PNG, berukuran 1440 × 900 (kecuali Evaluasi Praktik Mobile, 390 × 844).

No	Folder (di zip)	Nama folder yang disarankan	Route yang diusulkan	Menu sidebar aktif
1	Dashboard Manager	dashboard	/manager/dashboard	Dashboard
2	Tim Saya	tim-saya	/manager/team	Tim Saya
3	Pantau Pembelajaran	pantau-pembelajaran	/manager/learning-monitoring	Pantau Pembelajaran
4	SOP Compliance	kepatuhan-sop	/manager/sop-compliance	Kepatuhan SOP
5	Hasil Asesmen	hasil-asesmen	/manager/assessment-results	Hasil Asesmen
6	Evaluasi Praktik (Desktop)	evaluasi-praktik	/manager/evaluations/[id]	Evaluasi Praktik
7	Evaluasi Praktik (Mobile)	evaluasi-praktik-mobile	/manager/evaluations/[id] (viewport 390)	—
8	Matriks Kompetensi	matriks-kompetensi	/manager/competency-matrix	Matriks Kompetensi
9	Rekomendasi	rekomendasi	/manager/recommendations	Rekomendasi
10	Laporan Tim	laporan-tim	/manager/reports	Laporan Tim
11	Profil & Preferensi (Manager)	profil	/profile	Profil & Preferensi

Sidebar Manager berisi 10 item, urutannya: Dashboard, Tim Saya, Pantau Pembelajaran, Kepatuhan SOP, Hasil Asesmen, Evaluasi Praktik, Matriks Kompetensi, Rekomendasi, Laporan Tim, Profil & Preferensi. Footer berisi nama dan jabatan pengguna (Rina Wulandari, Manager). Item Profil memakai ikon orang, bukan ikon kotak empat.

Aturan khusus Manager:

Evaluasi Praktik tersedia di desktop dan mobile. Desktop memakai tabel rubrik dengan kolom 1 sampai 4 dan panel "Bukti dan catatan" di kanan. Mobile memakai rubrik satu kolom dengan segmented control, dan tombol "Simpan draf" serta "Kirim evaluasi" menempel di bawah (PRD 10.3, "usable on smartphone").
Tabel anggota tim memakai teks "Staf Gudang" sebagai jabatan anggota, bukan jabatan pengguna yang login.
Chip Matriks Kompetensi: Tercapai (success), Kesenjangan (warning), Belum dinilai (neutral).
Hak akses: Manager hanya melihat tim sendiri (FR-AUTH-005, data scope). Tampilan tidak menggantikan pembatasan dari backend.

Catatan: layar Profil & Preferensi (Manager) memakai layout yang sama dengan Profil karyawan, dan baris "Atasan" berisi atasan Manager, bukan nama pengguna sendiri.

Changelog
Revisi	Dikerjakan untuk	Isi
Revisi 1	Kamis	Header seragam di semua layar karyawan: judul Heading/24 di kiri, ID/EN dan RW di kanan, garis bawah 1px. Tab Riwayat dihapus dari Asesmen. Aksi di tabel diubah jadi teks biru.
Revisi 3	Setelah Jumat	Role Manager ditambahkan: 11 layar di Manager.zip, sidebar 10 item, Profil & Preferensi di sidebar, Evaluasi Praktik desktop dan mobile.
Revisi 2	Jumat	Video Tutorial dengan ikon play navy dan segitiga putih. Subjudul tanpa garis bawah. Chip hasil di Riwayat dan label menu bahasa Indonesia (Pembelajaran Wajib, Pembelajaran Opsional, Jalur Belajar).

Tim frontend cukup mengacu ke revisi terakhir. Kalau ada perbedaan dengan revisi sebelumnya, yang berlaku adalah yang paling bawah.

Yang belum final
Layar HR dan Superadmin belum dibuat.
Nilai radius, spacing, dan lebar layout belum diekspor dari Figma. Ukuran yang tertulis di dokumen ini berasal dari spesifikasi desain, perlu dicek ulang di Figma sebelum diimplementasikan.