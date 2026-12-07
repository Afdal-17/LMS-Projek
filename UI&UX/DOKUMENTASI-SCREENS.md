# Dokumentasi Screens Karyawan — Corporate LMS

File ini menjelaskan isi `screens-karyawan.zip`, yaitu 13 layar desain final untuk role **Employee** (karyawan). Dokumen ini dipakai tim frontend (Next.js + TypeScript + Tailwind, sesuai PRD Bagian 12.1) sebagai acuan saat membangun halaman.

## Sumber desain

- **File:** `UI&UX/Karyawan.zip` (repo `Afdal-17/LMS-Projek`, branch `main` setelah merge)
- **Isi:** 13 folder layar, masing-masing berisi `Desktop.png` (1440 × 900).
- **Pemakaian:** buka zip untuk melihat referensi visual. Jika ingin dipakai di kode, ekstrak ke `UI&UX/screens/` dan ikuti nama folder di tabel bawah.
- **Sumber tunggal:** jika ada perubahan desain, Karyawan.zip diganti dengan versi baru, dan dokumen ini diperbarui di commit yang sama. Frontend selalu mengacu ke versi yang ada di repo, bukan ke file di komputer masing-masing.

## Isi zip

Setiap folder di dalam zip berisi `Desktop.png` (1440 × 900).

| No | Folder (di zip) | Nama folder yang disarankan (`screens/`) | Route yang diusulkan | Menu sidebar aktif |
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

Catatan: Login tidak punya header dan sidebar, karena layoutnya split screen. Nama folder di kolom ketiga mengikuti huruf kecil dan tanda hubung, supaya aman dipakai di kode dan URL.

## Struktur layout

- **Sidebar:** lebar 232 px, latar navy `#142B4A`, tinggi penuh. 12 menu dengan urutan: Dashboard, Pembelajaran Saya, Pembelajaran Wajib, Pembelajaran Opsional, Jalur Belajar, Pustaka SOP, Video Tutorial, Asesmen, Kompetensi Saya, Sertifikat, Riwayat, Profil & Preferensi. Item aktif berlatar `#1E3A5F`. Footer berisi nama dan jabatan pengguna.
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

- **Chip status:** Label/12 medium, radius 4, padding 2 8.
  - Success: Selesai, Lulus, Aktif, Terpenuhi
  - Warning: Berjalan, Kesenjangan, Segera berakhir
  - Error: Terlambat, Tidak lulus (hanya untuk asesmen)
  - Neutral: Wajib, Opsional, Dikonfirmasi, Belum dinilai, Terkunci
- **Aksi di baris tabel:** teks biru `#2563EB`, 14 px, tanpa latar dan tanpa border (Button/Text).
- **Tombol utama navy:** hanya untuk aksi utama halaman (misalnya Masuk, Kirim).
- **Tabel:** tanpa kartu luar, garis pemisah 1 px `#E5E7EB`, lebar kolom tetap dan sama di setiap baris.
- **Progress bar:** tinggi 4 px, isi `#142B4A`, track `#E5E7EB`.
- **Kartu video (Video Tutorial):** thumbnail 16:9, radius 4, ikon play lingkaran navy 40×40 dengan segitiga putih di tengah.

## Aturan visual

- Flat: tanpa bayangan, gradien, emoji, atau warna dengan opacity.
- Radius 4 untuk elemen kecil, 6 untuk panel.
- Status selalu disertai teks, tidak hanya warna.
- Bahasa Indonesia. Layar English belum dibuat.

## Keputusan yang perlu dikonfirmasi pembimbing

1. **Pembelajaran Saya** menampilkan semua pembelajaran (wajib dan opsional) dengan chip. Pembelajaran Wajib dan Opsional sebagai daftar terfilter tanpa chip.
2. **Metode login:** desain menampilkan SSO sebagai jalur utama dan email/kata sandi sebagai opsi. PRD hanya menyebut identitas perusahaan (FR-AUTH-001).
3. **Profil & Preferensi** ada di sidebar, sesuai sitemap PRD. Keluar ada di halaman profil, bukan di header.
4. **Data sertifikat segera berakhir:** K3 Gudang (Dashboard) atau Keamanan Informasi Dasar (Sertifikat). Belum disamakan.
5. **Riwayat asesmen** hanya di menu Riwayat, tidak ada tab di halaman Asesmen.

## Yang belum final

- **Layar Manager** (Tim Saya, Evaluasi Praktik) dan layar HR serta Superadmin belum masuk zip ini.
- **Nilai radius, spacing, dan lebar layout** belum diekspor dari Figma. Ukuran yang tertulis di dokumen ini berasal dari spesifikasi desain, perlu dicek ulang di Figma sebelum diimplementasikan.
