# Dokumentasi Screens — Corporate LMS (semua role)

File ini menjelaskan referensi desain di folder `UI&UX/screens/`: layar **Karyawan** (13 menu), **Manager** (11 layar: 10 desktop + Evaluasi Praktik Mobile), **Superadmin** (13 menu beserta tab), **HR** (11 menu beserta tab), dan **template** reusable (9). Dokumen ini dipakai tim frontend (Next.js + TypeScript + Tailwind, sesuai PRD Bagian 12.1) sebagai acuan saat membangun halaman.

## Sumber desain

- **Lokasi:** semua referensi visual ada sebagai folder biasa, tanpa zip:
  - `UI&UX/screens/karyawan/` (13 layar karyawan)
  - `UI&UX/screens/manager/` (11 layar Manager)
  - `UI&UX/screens/superadmin/` (13 layar Superadmin)
  - `UI&UX/screens/hr/` (11 layar HR, plus Gap Analysis)
  - `UI&UX/screens/template/` (9 template reusable)
  - `UI&UX/screens/Logo/` (logo navy dan putih, SVG)
  - `UI&UX/screens/Foto/` (foto Login dan Sidebar, JPG)
- **Isi tiap folder:** satu subfolder per layar, berisi `Desktop.png` (1440 × 900). Evaluasi Praktik Mobile berukuran 390 × 844.
- **Nama folder:** huruf kecil dan tanda hubung, misalnya `screens/karyawan/pembelajaran-saya/`.
- **Cakupan:** folder `karyawan/`, `manager/`, `superadmin/`, dan `hr/` dipisah per role, supaya tim frontend bisa membedakan akses.
- **Sumber tunggal:** jika ada perubahan desain, file PNG di folder ini diganti, dan dokumen ini diperbarui di commit yang sama. Frontend selalu mengacu ke versi yang ada di repo, bukan ke file di komputer masing-masing.

## Isi folder

Setiap subfolder layar berisi `Desktop.png` (1440 × 900). Tabel di bawah untuk role Karyawan. Role Manager, Superadmin, dan HR punya tabel sendiri di bagian masing-masing.

| No | Folder (di screens) | Nama folder yang disarankan (`screens/`) | Route yang diusulkan | Menu sidebar aktif |
|---|---|---|---|---|
| 1 | Login | `login` | `/login` | — (tanpa sidebar) |
| 2 | Dashboard | `dashboard` | `/dashboard` | Dashboard |
| 3 | Pembelajaran Saya | `pembelajaran-saya` | `/learning` | Pembelajaran Saya |
| 4 | Pembelajaran Wajib | `pembelajaran-wajib` | `/learning/mandatory` | Pembelajaran Wajib |
| 5 | Pembelajaran Opsional | `pembelajaran-opsional` | `/learning/optional` | Pembelajaran Opsional |
| 6 | Jalur Belajar | `jalur-belajar` | `/learning-path` | Jalur Belajar |
| 7 | Pustaka SOP | `pustaka-sop` | `/sop` | Pustaka SOP |
| 8 | Video Tutorial | `video-tutorial` | `/videos` | Video Tutorial |
| 9 | Asesmen | `asesmen` | `/assessments` | Asesmen |
| 10 | Kompetensi Saya | `kompetensi-saya` | `/competencies` | Kompetensi Saya |
| 11 | Sertifikat | `sertifikat` | `/certificates` | Sertifikat |
| 12 | Riwayat | `riwayat` | `/history` | Riwayat |
| 13 | Profil & Preferensi | `profil-preferensi` | `/profile` | Profil & Preferensi |

**Tampilan mobile (390 × 844) untuk Karyawan**, di grup Karyawan:
- `Navigasi Mobile - Dashboard / Mobile`: header dengan hamburger sticky, ringkasan, lima tugas wajib dan opsional sebagai kartu (judul, jenis, tenggat, chip status, aksi), status kompetensi, learning path, dan sertifikat yang segera berakhir.
- `Navigasi Mobile - Drawer / Mobile`: drawer 280 px, latar navy, 12 menu sesuai sidebar desktop, logo di atas, footer nama pengguna.

Acuan ini dipakai untuk semua role. Lihat bagian Navigasi mobile.

Catatan: Login tidak punya header dan sidebar, karena layoutnya split screen. Nama folder di kolom ketiga mengikuti huruf kecil dan tanda hubung, supaya aman dipakai di kode dan URL.

## Struktur layout

- **Sidebar:** lebar 232 px, latar navy `#142B4A`, tinggi penuh. Padding atas dan bawah 32 px.
- **Brand di sidebar (logo dan teks "Corporate LMS"):**
  - File: `Sidebar Putih Transpara.svg` (logo putih dengan teks sudah termasuk).
  - Teks: **Heading/20, bold (700)**, putih. Lebih besar dan lebih tebal dari nama menu (Body/14), supaya brand terbaca sebagai identitas.
  - **Sejajar dengan menu:** ikon logo dimulai dari garis x yang sama dengan ikon menu (padding kiri 24 px). Jangan digeser ke kanan.
  - Jarak dari tepi atas 32 px, lalu garis pemisah tipis 1 px `rgba(255,255,255,0.12)` sebelum menu pertama.
- **Nama menu profil di semua role:** tertulis **Profil & Preferensi** (bukan "Profil" saja). Halaman judul di header juga "Profil & Preferensi" atau "Profil" sesuai lebar header, tapi nama menu di sidebar wajib lengkap.
- **Ikon menu Profil & Preferensi:** di semua role (Employee, Manager, Superadmin) memakai ikon **user-circle** (orang dalam lingkaran), 18 px, stroke 1.5. Jangan memakai ikon perisai atau kotak untuk Profil.
- **Ikon menu lain:** setiap menu punya ikon sendiri dan tidak boleh sama dengan menu lain di role yang sama. 12 menu dengan urutan: Dashboard, Pembelajaran Saya, Pembelajaran Wajib, Pembelajaran Opsional, Jalur Belajar, Pustaka SOP, Video Tutorial, Asesmen, Kompetensi Saya, Sertifikat, Riwayat, Profil & Preferensi. Item aktif berlatar `#1E3A5F`. Footer berisi nama dan jabatan pengguna.
- **Header:** tinggi 56 px, garis bawah 1 px `#E5E7EB`. Kiri: judul halaman (Heading/24). Kanan: language switch ID/EN (Label/12, ID aktif dengan garis bawah) dan avatar RW (32 px, lingkaran, latar `#F3F4F6`).
- **Main:** padding 32 px di semua sisi, gap 24 px antar bagian.
- **Subjudul:** baris pertama di konten, Body/14, `#6B7280`. Judul tidak diulang di konten.

## Tipografi

Skala yang dipakai: 12, 14, 16, 20, 24. Tidak ada ukuran di luar skala ini.

| Pemakaian | Style | Ukuran / line height |
|---|---|---|
| Judul halaman (header) | Heading/24 semibold | 24 / 32 |
| Judul bagian | Heading/16 semibold | 16 / 24 |
| Teks isi, subjudul | Body/14 | 14 / 20 |
| Label tabel, meta | Label/12 medium | 12 / 18 |
| Label tebal | Label/14 bold | 14 / 20 |

## Warna

| Token | Nilai | Pemakaian |
|---|---|---|
| text.primary | `#111827` | Judul, isi tabel |
| text.secondary | `#6B7280` | Subjudul, label, meta |
| text.disabled | `#9CA3AF` | Item terkunci |
| brand.navy | `#142B4A` | Sidebar, progress bar |
| brand.sidebar | `#1E3A5F` | Item sidebar aktif |
| action.link | `#2563EB` | Aksi di baris tabel (teks biru) |
| surface.selected | `#EAF1FC` | Langkah yang sedang berjalan |
| border.default | `#E5E7EB` | Garis pemisah, garis header |
| status.neutralBg | `#F3F4F6` | Chip netral, avatar, info bar |
| status.success | text `#15803D`, bg `#DCFCE7` | Selesai, Lulus, Aktif, Terpenuhi |
| status.warning | text `#B45309`, bg `#FEF3C7` | Berjalan, Kesenjangan, Segera berakhir |
| status.error | text `#B91C1C`, bg `#FEE2E2` | Terlambat, Tidak lulus |

## Komponen

- **Kontrol filter dan pencarian** (dropdown Status, Kategori, Periode, dan kolom Cari nama): tinggi 40 px, radius 4, border 1 px `#E5E7EB`, teks placeholder `#6B7280` (Body/14), teks isi `#111827`.
- **Tombol** (utama, sekunder, Ekspor, Unduh, Simpan): tinggi 36 px, radius 4, padding horizontal 16. Teks tombol utama putih di atas latar `#142B4A`. Teks tombol sekunder `#111827` di atas latar putih dengan border 1 px `#E5E7EB`. Teks Label/14 bold.
- **Tab:** tanpa radius dan tanpa latar. Tab aktif teks bold `#111827` dengan garis bawah 2 px navy. Tab tidak aktif teks regular `#6B7280`.
- **Teks aksi di tabel** (Ubah, Lihat, Ingatkan, Unduh, Setujui): biru `#2563EB`, tanpa underline, tanpa border, tanpa latar.
- **Chip status:** Label/12 medium, radius 4, padding 2 8.
  - Success: Selesai, Lulus, Aktif, Terpenuhi
  - Warning: Berjalan, Kesenjangan, Segera berakhir
  - Error: Terlambat, Tidak lulus (hanya untuk asesmen)
  - Neutral: Wajib, Opsional, Dikonfirmasi, Belum dinilai, Terkunci
- **Aksi di baris tabel:** teks biru `#2563EB`, 14 px, tanpa latar dan tanpa border (Button/Text).
- **Tombol utama navy:** hanya untuk aksi utama halaman (misalnya Masuk, Kirim).
- **Tabel:** dibungkus border luar 1 px `#E5E7EB` dengan radius 6, tanpa shadow. Garis pemisah antar baris 1 px `#E5E7EB`. Header tabel latar `#F3F4F6`. Lebar kolom tetap dan sama di setiap baris. Sama dengan tabel di layar Karyawan final.
- **Progress bar:** tinggi 4 px, isi `#142B4A`, track `#E5E7EB`.
- **Kartu video (Video Tutorial):** thumbnail 16:9, radius 4, ikon play lingkaran navy 40×40 dengan segitiga putih di tengah.

## Aturan visual

- Flat: tanpa bayangan, gradien, emoji, atau warna dengan opacity.
- **Radius 4 px** untuk semua kontrol: tombol, input, dropdown (select), chip, dan tombol Ekspor/Unduh.
- **Radius 6 px** untuk panel dan border luar tabel.
- Status selalu disertai teks, tidak hanya warna.
- Bahasa Indonesia. Layar English belum dibuat.

## Keputusan yang perlu dikonfirmasi pembimbing

1. **Pembelajaran Saya** menampilkan semua pembelajaran (wajib dan opsional) dengan chip. Pembelajaran Wajib dan Opsional sebagai daftar terfilter tanpa chip.
2. **Metode login:** desain menampilkan SSO sebagai jalur utama dan email/kata sandi sebagai opsi. PRD hanya menyebut identitas perusahaan (FR-AUTH-001).
3. **Profil & Preferensi** ada di sidebar, sesuai sitemap PRD. Keluar ada di halaman profil, bukan di header.
4. **Data sertifikat segera berakhir:** K3 Gudang (Dashboard) atau Keamanan Informasi Dasar (Sertifikat). Belum disamakan.
5. **Riwayat asesmen** hanya di menu Riwayat, tidak ada tab di halaman Asesmen.

## Kewenangan sertifikat per role (PRD 5.1 dan 5.2)

- **Superadmin:** mengatur **template** (Ubah, Tambah template). Memantau sertifikat terbit dan perpanjangan dengan aksi **Lihat** saja. Tidak ada aksi Cabut atau Perpanjang.
- **HR:** mengelola **sertifikat terbit**. Aksi **Lihat** dan **Cabut** di tab Sertifikat Terbit. Aksi **Lihat** dan **Perpanjang** di tab Perpanjangan. Tidak ada tab Template.
- **Karyawan:** melihat dan mengunduh sertifikat miliknya.
- **Manager:** tidak mengelola sertifikat.

## Status sertifikat

Mengikuti PRD 7.9 dan 7.11. Nama status harus sama di semua tabel, chip, dan filter.

| Status | Istilah PRD | Warna |
|---|---|---|
| Aktif | (wajar, tidak disebut PRD) | hijau (success) |
| Mendekati kedaluwarsa | "mendekati kedaluwarsa" (7.11) | kuning (warning) |
| Kedaluwarsa | "expired" (7.9) | abu-abu (neutral) |
| Dicabut | "revoked" (7.9) | merah (error) |

Batas hari untuk "Mendekati kedaluwarsa" belum ditentukan PRD, dan ditentukan lewat pengingat renewal di konfigurasi template.

## Kolom tanggal sertifikat

Gunakan **Tanggal Kedaluwarsa** (PRD 7.9). Jangan memakai "Berakhir" atau "Sisa Hari". Label di template sertifikat juga memakai "Tanggal Kedaluwarsa".

## Role Manager

Folder: `UI&UX/screens/manager/`. Isinya 11 file PNG: 10 desktop berukuran 1440 × 900, dan Evaluasi Praktik Mobile berukuran 390 × 844. Desain Evaluasi Praktik Mobile sudah final dan tidak berubah dari versi sebelumnya.

| No | Folder (di screens) | Nama folder yang disarankan | Route yang diusulkan | Menu sidebar aktif |
|---|---|---|---|---|
| 1 | Dashboard Manager | `dashboard` | `/manager/dashboard` | Dashboard |
| 2 | Tim Saya | `tim-saya` | `/manager/team` | Tim Saya |
| 3 | Pantau Pembelajaran | `pantau-pembelajaran` | `/manager/learning-monitoring` | Pantau Pembelajaran |
| 4 | SOP Compliance | `kepatuhan-sop` | `/manager/sop-compliance` | Kepatuhan SOP |
| 5 | Hasil Asesmen | `hasil-asesmen` | `/manager/assessment-results` | Hasil Asesmen |
| 6 | Evaluasi Praktik (Desktop) | `evaluasi-praktik` | `/manager/evaluations/[id]` | Evaluasi Praktik |
| 7 | Evaluasi Praktik (Mobile) | `evaluasi-praktik-mobile` | `/manager/evaluations/[id]` (viewport 390) | — |
| 8 | Matriks Kompetensi | `matriks-kompetensi` | `/manager/competency-matrix` | Matriks Kompetensi |
| 9 | Rekomendasi | `rekomendasi` | `/manager/recommendations` | Rekomendasi |
| 10 | Laporan Tim | `laporan-tim` | `/manager/reports` | Laporan Tim |
| 11 | Profil & Preferensi | `profil-preferensi` | `/profile` | Profil & Preferensi |

**Sidebar Manager** berisi 10 item, urutannya: Dashboard, Tim Saya, Pantau Pembelajaran, Kepatuhan SOP, Hasil Asesmen, Evaluasi Praktik, Matriks Kompetensi, Rekomendasi, Laporan Tim, Profil & Preferensi. Footer berisi nama dan jabatan pengguna (Rina Wulandari, Manager). Item Profil memakai ikon orang, bukan ikon kotak empat.

**Aturan khusus Manager:**
- **Evaluasi Praktik** tersedia di desktop dan mobile. Desktop memakai tabel rubrik dengan kolom 1 sampai 4 dan panel "Bukti dan catatan" di kanan. Mobile memakai rubrik satu kolom dengan segmented control, dan tombol "Simpan draf" serta "Kirim evaluasi" menempel di bawah (PRD 10.3, "usable on smartphone").
- **Tabel anggota tim** memakai teks "Staf Gudang" sebagai jabatan anggota, bukan jabatan pengguna yang login.
- **Chip Matriks Kompetensi:** Tercapai (success), Kesenjangan (warning), Belum dinilai (neutral).
- **Hak akses:** Manager hanya melihat tim sendiri (FR-AUTH-005, data scope). Tampilan tidak menggantikan pembatasan dari backend.

Catatan: layar **Profil & Preferensi (Manager)** memakai layout yang sama dengan Profil karyawan, dan baris "Atasan" berisi atasan Manager, bukan nama pengguna sendiri.

## Aturan warna untuk frontend

Navy `#142B4A` hanya untuk **latar sidebar** dan **tombol utama**. Di luar itu, gunakan warna berikut. Jangan memakai navy untuk teks.

| Elemen | Warna | Catatan |
|---|---|---|
| Judul halaman (header) | `#111827` | Heading/24 |
| Judul bagian | `#111827` | Heading/16 |
| Isi tabel dan teks utama | `#111827` | Body/14 |
| Label, subjudul, meta, placeholder | `#6B7280` | Label/12, Body/14 |
| Teks disabled | `#9CA3AF` | |
| Link dan aksi di tabel | `#2563EB` | Button/Text, bukan navy |
| Latar sidebar | `#142B4A` | |
| Item sidebar aktif | `#1E3A5F` | |
| Teks di sidebar | `#FFFFFF` / `#E2E8F0` | Label dan nama pengguna |
| Tombol utama (Simpan, Masuk, Terapkan, Unduh) | latar `#142B4A`, teks putih | |
| Tombol sekunder (Batal, Atur ulang) | latar putih, border 1px `#E5E7EB`, teks `#111827` | |
| Tombol bahaya (Nonaktifkan) | border dan teks `#B91C1C` | Varian Bahaya |
| Progress bar | isi `#142B4A`, track `#E5E7EB` | Satu-satunya tempat navy di luar sidebar dan tombol |
| Kotak centang dipilih | `#142B4A` | |
| Garis pemisah dan border | `#E5E7EB` | |
| Chip Sukses (Aktif, Lulus, Selesai, Terpenuhi) | teks `#15803D`, latar `#DCFCE7` | |
| Chip Peringatan (Berjalan, Kesenjangan, Segera berakhir) | teks `#B45309`, latar `#FEF3C7` | |
| Chip Bahaya (Terlambat, Tidak lulus) | teks `#B91C1C`, latar `#FEE2E2` | |
| Chip Netral (Wajib, Opsional, Draf, Belum dinilai) | teks `#6B7280`, latar `#F3F4F6` | |
| Latar putih konten | `#FFFFFF` | |

**Catatan untuk tim frontend:** beberapa layar di desain sketsa masih memakai navy untuk teks (misalnya judul atau angka ringkasan). Itu dianggap menyimpang dari aturan di atas. Ikuti tabel ini, bukan screenshot, jika ada perbedaan.

## Role Superadmin

Sumber: `UI&UX/screens/superadmin/` (13 layar). Setiap menu sidebar punya satu layar utama. Status:

- **Final (Desktop):** Dashboard, Organisasi, Profil & Preferensi.
- **Desain halaman per tab:** semua tab dari daftar di bawah sudah punya frame di `UI&UX/screens/superadmin/` (Organisasi, Akun & Akses, Manajemen SOP, Manajemen Pembelajaran, Jalur Belajar, Asesmen, Kompetensi, Sertifikasi, Integrasi HRIS, Laporan, Sistem).
- **Status frame:** sebagian frame masih bernama "/ Sketch", tapi isinya sudah desain final. Nama file tidak mempengaruhi isi.

Sidebar Superadmin berisi 13 item, dengan urutan: Dashboard, Organisasi, Akun & Akses, Manajemen SOP, Manajemen Pembelajaran, Jalur Belajar, Asesmen, Kompetensi, Sertifikasi, Integrasi HRIS, Laporan, Sistem, Profil & Preferensi. Footer berisi nama dan jabatan **Superadmin**.

### Tab per halaman

**Setiap tab di bawah ini sudah punya frame desain sendiri** di folder `screens/superadmin/`. Tab yang strukturnya sama dengan tab lain (misalnya Departemen dan Jabatan) mengikuti pola tabel yang sama, dan frontend membuatnya dengan komponen yang sama.


| Menu | Tab (aktif pertama) |
|---|---|
| Organisasi | Karyawan, Departemen, Jabatan, Struktur Organisasi |
| Akun & Akses | Akun, Peran, Izin, Cakupan Akses |
| Manajemen SOP | Pustaka, Kategori, Versi, Alur Persetujuan, Laporan Konfirmasi |
| Manajemen Pembelajaran | Kursus, Pelajaran, Video, Materi |
| Jalur Belajar | Semua Jalur, Wajib, Opsional, Aturan Penugasan |
| Asesmen | Asesmen, Bank Soal, Hasil, Remedial |
| Kompetensi | Kerangka, Standar Posisi, Matriks, Evaluasi Praktik, Gap Analysis |
| Sertifikasi | Template (Ubah, Tambah template), Sertifikat Terbit (Lihat), Perpanjangan (Lihat). Superadmin hanya memantau sertifikat terbit dan perpanjangan. |
| Integrasi HRIS | Sinkronisasi, Konfigurasi API, Log, Pemetaan Field |
| Laporan | Penyelesaian Wajib, Kepatuhan SOP, Asesmen Lulus, Kompetensi Terpenuhi |
| Sistem | Lokalisasi, Notifikasi, Penyimpanan, Log Audit, Konfigurasi |
| Dashboard, Profil & Preferensi | tidak ada tab |

Frontend memakai satu komponen tab untuk semua halaman ini. Tab aktif memakai teks bold `#111827` dengan garis bawah 2px navy.

### Template desain sertifikat (dokumen cetak)

File di `UI&UX/screens/template/`:
- **`Template Sertifikat.png`**: latar sertifikat saja, tanpa teks. Dipakai sebagai bahan dasar yang diisi data oleh sistem.
- **`Contoh Sertifikat.png`**: contoh hasil dengan placeholder. Dipakai frontend sebagai acuan saat menambahkan logika pengisian.

Keduanya bukan layar aplikasi.

- **Placeholder data** (diisi sistem saat terbit, nama dalam bahasa Indonesia): `{NAMA_KARYAWAN}`, `{NAMA_PROGRAM}`, `{TANGGAL_TERBIT}`, `{TANGGAL_BERAKHIR}`, `{ID_VERIFIKASI}`, `{TANDA_TANGAN}` (dua kotak), `{STATUS_KETERANGAN}` (pojok kanan atas, kosong untuk sertifikat aktif).
- **Label tanggal:** "Tanggal Terbit" dan "Tanggal Berakhir" (sesuai istilah di tabel Sertifikat Terbit).
- **Dua penandatangan:** Kepala HR (Departemen Sumber Daya Manusia) dan Kepala Divisi (Divisi Operasional).
- **Verification ID:** tampil sebagai teks dan QR code di tengah bawah, sesuai PRD 7.9.
- **Latar:** foto gedung dengan overlay navy dan ornamen biru. Ini pengecualian dari aturan "tanpa foto", khusus untuk dokumen cetak. Tidak berlaku untuk layar aplikasi.

### Template reusable (`UI&UX/screens/template/`)

Aksi dan filter di setiap layar memakai template ini, bukan desain per halaman: Modal Konfirmasi (Netral dan Bahaya), Modal Form, Filter dan Ekspor, Drawer Detail, Viewer SOP, Toast, Picker, Unggah Dokumen, dan State Kosong dan Error.

## Aturan khusus Laporan

- **Nama laporan** (kolom "Nama laporan") berwarna netral `#111827`, bukan biru dan bukan warna status.
- **Format file** (PDF, XLSX, CSV) berwarna netral `#6B7280`, tanpa chip warna. Format bukan status, jadi tidak boleh diberi merah atau hijau.
- **Tombol Unduh** tetap biru `#2563EB`, tanpa underline, sebagai satu-satunya aksi di baris.
- **Angka ringkasan** (Penyelesaian wajib, Kepatuhan SOP, Asesmen lulus, Evaluasi selesai) berwarna netral `#111827` sampai ambang warnanya disepakati pembimbing.

## Role HR

Sumber: `UI&UX/screens/hr/` (11 layar menu dan 1 tab tambahan).

Sidebar HR berisi 11 item, urutannya: Dashboard, Karyawan, Program Pembelajaran, Penugasan Pelatihan, Kepatuhan SOP, Hasil Asesmen, Matriks dan Gap Kompetensi, Hasil Evaluasi Praktik, Sertifikat, Laporan, Profil & Preferensi. Footer berisi nama dan jabatan **HR**.

| No | Folder | Route yang diusulkan | Catatan |
|---|---|---|---|
| 1 | Dashboard HR | `/hr/dashboard` | Ringkasan dan perlu tindakan |
| 2 | Karyawan | `/hr/employees` | Tabel dengan filter Departemen, Jabatan, dan cari nama |
| 3 | Program Pembelajaran | `/hr/programs` | Tab Semua Program, Wajib, Opsional |
| 4 | Penugasan Pelatihan | `/hr/assignments` | Tab Aktif dan Selesai |
| 5 | Kepatuhan SOP | `/hr/sop-compliance` | Konfirmasi SOP dan aksi Ingatkan |
| 6 | Hasil Asesmen | `/hr/assessment-results` | Ringkasan lulus dan rata-rata nilai |
| 7 | Matriks dan Gap Kompetensi | `/hr/competency-matrix` | Tab Matriks (aktif) dan Gap Analysis |
| 8 | Hasil Evaluasi Praktik | `/hr/practical-evaluations` | Status Dipublikasikan dan aksi Lihat |
| 9 | Sertifikat | `/hr/certificates` | Tab Sertifikat Terbit (Lihat, Cabut) dan Perpanjangan (Lihat, Perpanjang). Tidak ada tab Template di HR. |
| 10 | Laporan | `/hr/reports` | Aturan warna khusus, lihat bagian Aturan khusus Laporan |
| 11 | Profil & Preferensi | `/profile` | Data HRIS, preferensi bahasa, dan Keluar |

Semua tab di halaman HR sudah punya frame di `UI&UX/screens/hr/`, termasuk Sertifikat - Perpanjangan dan Sistem - Penyimpanan untuk Superadmin.

Karyawan HR belum ada di folder ini, karena sidebarnya memakai folder `screens/karyawan/`.

## Aset visual (logo dan foto)

Semua aset ada di `UI&UX/screens/` dan dipakai lintas role. Jangan membuat salinan baru di folder role.

**Acuan terbaru:** file logo dan foto di bawah ini adalah versi final yang menggantikan semua versi sebelumnya. Jika menemukan file logo atau foto Login/Sidebar dengan nama atau lokasi lain, abaikan dan gunakan yang tercantum di sini.

| Aset | File | Pemakaian |
|---|---|---|
| Logo navy (latar terang) | `screens/Logo/Logo App Corporate LMS.svg` | Header putih, panel kanan Login, favicon |
| Logo putih + teks (latar navy) | `screens/Logo/Sidebar Putih Transpara.svg` | Brand di sidebar navy (lihat aturan di bawah) |
| Foto Login | `screens/Foto/Login.jpg` | Panel kiri halaman Login |
| Foto Sidebar | `screens/Foto/Sidebar.jpg` | Eksperimen, lihat aturan di bawah |

**Aturan foto:**
- **Login:** foto latar dengan overlay navy, **opacity foto 10%**. Logo dan judul putih di atasnya.
- **Sidebar:** foto latar dengan overlay navy, **opacity foto 5%**. Hanya untuk eksperimen (inovasi), dan dipasang di area logo saja. Area menu tetap navy polos supaya teks tetap terbaca.
- **Halaman kerja (Main, tabel, form):** tidak ada foto.

**Logo:** versi navy dan putih sudah final. Gunakan file SVG, bukan PNG, supaya tajam di semua ukuran. Logo navy harus transparan (tanpa kotak putih) dan memakai warna `#142B4A`.

## Navigasi mobile (PRD 10.1 dan 10.3)

Mengikuti PRD: navigasi mobile berupa **drawer**, bukan bottom navigation.

- **Header mobile (390 px):** tinggi 56 px, **sticky di atas** (`position: sticky; top: 0`, atau fixed). Tidak boleh ikut ter-scroll. Isi: tombol hamburger (menu, 24 px) di kiri, judul halaman (Heading/16), dan avatar di kanan.
- **Drawer:** lebar 280 px, latar navy `#142B4A`, muncul dari kiri dengan overlay navy 40%. Isi menu sama dengan sidebar desktop untuk role tersebut, dengan urutan dan ikon yang sama.
- **Logo di drawer:** `Sidebar Putih Transpara.svg`, 24 px padding kiri, 32 px padding atas, sama dengan sidebar desktop.
- **Tutup drawer:** klik di luar overlay atau tombol close. Drawer tidak ikut ter-scroll dengan halaman.
- **Yang tidak boleh:** bottom navigation, tombol navigasi di dalam konten yang ikut ter-scroll.
- **Isi mobile sama dengan desktop.** Tidak ada blok yang dihapus. Baris tabel atau daftar di desktop dikonversi menjadi kartu di mobile (PRD 10.3). Setiap kartu memuat isi baris yang sama: judul, jenis, status, tenggat, dan tombol aksi.
- **Desktop tidak memakai kartu** untuk daftar tugas. Kartu hanya dipakai di mobile.
- **Acuan tunggal:** navigasi mobile hanya dibuat untuk **Karyawan** (frame "Navigasi Mobile - Drawer / Mobile" di grup Karyawan). Role Manager, HR, dan Superadmin **tidak perlu desain baru**. Cukup pakai pola yang sama dan ganti isi menunya dengan urutan dari sidebar desktop masing-masing role.

## Ukuran logo aplikasi

- **Halaman Login (panel kiri):** logo putih 64 px tinggi, di tengah, di atas judul "Selamat Datang di Corporate LMS".
- **Halaman Login (panel kanan):** tidak ada logo, cukup judul "Masuk".
- **Sidebar:** logo tetap sejajar dengan ikon menu (lihat aturan brand di sidebar). Jangan dibuat lebih besar dari tinggi item menu, karena akan merusak tata letak 13 menu.
- **Header halaman lain:** tidak ada logo. Judul halaman dan avatar saja.
- **Favicon dan tab browser:** 32 px dan 16 px, memakai file navy dengan latar navy `#142B4A` dan radius 6 px.

## Status halaman Login

- **Login biasa** (email dan kata sandi): sebagai acuan sementara.
- **Login SSO** (satu tombol "Masuk dengan SSO perusahaan"): varian alternatif. Tombol langsung redirect ke login perusahaan, tanpa layar perantara.
- **Keputusan metode login** masih menunggu pembimbing atau tim IT. Sampai itu, dua varian tetap ada sebagai pembanding.

## Ikon menu (final, semua role)

Aturan: satu konsep, satu ikon, di semua role. Ikon yang sudah dipakai untuk konsep lain tidak boleh dipakai lagi. Semua ikon dari Lucide, 18 px, stroke 1.5.

| Menu | Ikon (Lucide) | Role |
|---|---|---|
| Dashboard | layout-grid | Semua |
| Karyawan / Organisasi | users | HR, Superadmin |
| Pembelajaran Saya | book-open | Karyawan |
| Pembelajaran Wajib | book-check | Karyawan |
| Pembelajaran Opsional | book-plus | Karyawan |
| Program Pembelajaran / Manajemen Pembelajaran | book-open | HR, Superadmin |
| Pantau Pembelajaran | book-open | Manager |
| Penugasan Pelatihan | send | HR |
| Tim Saya | users | Manager |
| Jalur Belajar | ikon kotak dengan penanda (sesuai screenshot Superadmin) | Karyawan, Superadmin |
| Pustaka SOP / Manajemen SOP | file-text | Karyawan, Superadmin |
| Kepatuhan SOP | clipboard-check | HR, Manager |
| Video Tutorial | play | Karyawan |
| Asesmen / Hasil Asesmen | graduation-cap | Karyawan, HR, Manager, Superadmin |
| Hasil Evaluasi Praktik | clipboard-pen | HR |
| Kompetensi / Matriks / Gap | target | Karyawan, HR, Manager, Superadmin |
| Kompetensi Saya | target | Karyawan |
| Sertifikat / Sertifikasi | papan dengan lencana (sama dengan ikon Sertifikat di Karyawan dan HR) | Karyawan, HR, Superadmin |
| Riwayat | history | Karyawan |
| Rekomendasi | lightbulb | Manager |
| Laporan | file-bar-chart | HR, Superadmin |
| Laporan Tim | clipboard-list | Manager |
| Evaluasi Praktik | play | Manager |
| Integrasi HRIS | refresh-cw | Superadmin |
| Akun & Akses | user-cog | Superadmin |
| Sistem | settings | Superadmin |
| Profil & Preferensi | user-circle | Semua |

## Changelog

| Revisi | Dikerjakan untuk | Isi |
|---|---|---|
| Revisi 21 | Setelah revisi 20 | Ditambahkan daftar frame mobile Karyawan (Dashboard dan Drawer) sebagai acuan navigasi dan konten mobile. |
| Revisi 20 | Setelah revisi 19 | Kewenangan sertifikat dipisah per role (PRD 5.1 dan 5.2): Superadmin mengatur template dan memantau, HR mengelola sertifikat (Cabut, Perpanjang). Status disamakan dengan PRD (Aktif, Mendekati kedaluwarsa, Kedaluwarsa, Dicabut). Kolom tanggal memakai Tanggal Kedaluwarsa. Template dipisah menjadi latar dan contoh. |
| Revisi 19 | Setelah revisi 18 | Ditegaskan: desktop memakai daftar baris, bukan kartu. Mobile mengonversi baris tersebut menjadi kartu dengan isi yang sama (PRD 10.3). Isi mobile tidak boleh dikurangi dibanding desktop. |
| Revisi 18 | Setelah revisi 17 | Navigasi mobile hanya didesain satu kali sebagai acuan (Karyawan). Role lain memakai pola yang sama dengan isi menu sesuai sidebar masing-masing. |
| Revisi 17 | Setelah revisi 16 | Ditambahkan aturan navigasi mobile sesuai PRD (drawer, bukan bottom navigation). Header mobile dengan hamburger wajib sticky di atas. |
| Revisi 16 | Setelah revisi 15 | Ditambahkan aturan ukuran logo aplikasi: Login 64 px tinggi, sidebar sejajar menu, favicon 32 dan 16 px dengan latar navy. |
| Revisi 15 | Setelah revisi 14 | Brand di sidebar wajib sejajar dengan ikon menu (padding kiri 24 px) dan lebih besar dari menu: Heading/20 bold. Nama file aset disesuaikan dengan folder terbaru (Logo App Corporate LMS, Sidebar Putih Transpara, Template Sertifikat). |
| Revisi 14 | Setelah revisi 13 | Template desain sertifikat diganti ke versi final (Sertifikat_Desain.png). Layar konfigurasi template sertifikat (Superadmin, Sertifikasi - Konfigurasi Template) sudah tersedia. |
| Revisi 13 | Setelah revisi 12 | Placeholder sertifikat dibakukan dalam bahasa Indonesia: `{ID_VERIFIKASI}`, dan `{STATUS_KETERANGAN}` di pojok kanan atas. Logo sertifikat boleh memakai kapsul kaca (keputusan desain, berbeda dari logo aplikasi). |
| Revisi 12 | Setelah revisi 11 | Ditambahkan template desain sertifikat (dokumen cetak) dengan placeholder data, label Tanggal Terbit dan Tanggal Berakhir, dua penandatangan, dan verification ID dengan QR code. |
| Revisi 11 | Setelah revisi 10 | Ditambahkan aturan rinci untuk kontrol filter dan pencarian, tombol (tinggi, radius, warna teks), tab, dan teks aksi di tabel. |
| Revisi 10 | Setelah revisi 9 | Zip final dicocokkan dengan isi folder: Karyawan 13 layar (termasuk Pembelajaran Saya), Manager 11 layar (termasuk Evaluasi Praktik Mobile yang sudah final), Superadmin 13 menu beserta tab, HR 11 menu beserta tab. Tabel ikon dan sidebar tetap mengikuti desain final. |
| Revisi 9 | Setelah revisi 8 | Ditambahkan bagian Ikon menu (final, semua role): satu konsep satu ikon, ikon yang sama untuk konsep yang sama di semua role. |
| Revisi 8 | Setelah revisi 7 | Aset Login dan Sidebar (logo dan foto) diganti dengan versi terbaru. Versi lama dihapus dari repo. Acuan Login dan Sidebar sekarang mengikuti file di folder Logo dan Foto. |
| Revisi 7 | Setelah revisi 6 | Ditambahkan bagian Aset visual (logo dan foto) dengan opacity foto Login 10% dan Sidebar 5%, serta status halaman Login (biasa dan SSO). |
| Revisi 6 | Setelah revisi 5 | Semua tab Superadmin dan HR sudah punya frame desain. Ditambahkan: Sistem - Penyimpanan, Sertifikat - Perpanjangan, dan frame tab lainnya. Dokumen diperbarui agar tidak lagi menyebut tab sebagai tugas frontend. |
| Revisi 5 | Setelah revisi 4 | Role HR ditambahkan (11 layar + Gap Analysis). Format file Laporan (PDF, XLSX) dibuat netral, tanpa warna. Nama menu profil di semua role diseragamkan menjadi Profil & Preferensi. |
| Revisi 4 | Setelah revisi 3 | Superadmin: 13 menu, sketsa dan desain final. Tab selain yang aktif belum didesain (diurus frontend, lihat daftar tab). Ikon Profil & Preferensi diseragamkan ke user-circle di semua role. |
| Revisi 3 | Setelah Jumat | Role Manager ditambahkan: 11 layar di `screens/manager/`, sidebar 10 item, Profil & Preferensi di sidebar, Evaluasi Praktik desktop dan mobile. |
| Revisi 2 | Jumat | Video Tutorial dengan ikon play navy dan segitiga putih. Subjudul tanpa garis bawah. Chip hasil di Riwayat dan label menu bahasa Indonesia (Pembelajaran Wajib, Pembelajaran Opsional, Jalur Belajar). |
| Revisi 1 | Kamis | Header seragam di semua layar karyawan: judul Heading/24 di kiri, ID/EN dan RW di kanan, garis bawah 1px. Tab Riwayat dihapus dari Asesmen. Aksi di tabel diubah jadi teks biru. |

Tim frontend cukup mengacu ke revisi terakhir. Kalau ada perbedaan dengan revisi sebelumnya, yang berlaku adalah yang paling bawah.

## Yang belum final

- **Nama file "/ Sketch"** di sebagian frame Superadmin. Isinya sudah final, nama bisa dirapikan kapan saja.
- **Duplikat di zip:** Kompetensi (4 frame) ada di dua zip dengan isi sama. Template ada dengan dua nama ("Sertifikat - Template" dan "Sertifikasi - Template"). Pakai salah satu.
- **Status "Menunggu persetujuan"** di Sertifikasi - Perpanjangan: netral, sampai ada aturan batas waktu dari pembimbing. Jangan memakai merah.
- **Format file Laporan** (PDF, XLSX): harus netral. Beberapa frame masih berwarna dan perlu diperbaiki.
- **Footer dan avatar Superadmin:** pastikan konsisten di semua frame Superadmin (Rina Wibowo, RW).
- **Program Pembelajaran Opsional (HR):** sesuai keputusan, berupa kartu tanpa tenggat. Frame yang ada masih tabel dan perlu diubah.
- **Metode login, data sertifikat, dan warna angka ringkasan** masih menunggu keputusan pembimbing (lihat bagian Keputusan).
- **Nilai radius, spacing, dan lebar layout** belum diekspor dari Figma. Ukuran di dokumen ini berasal dari spesifikasi desain, perlu dicek ulang di Figma sebelum diimplementasikan.