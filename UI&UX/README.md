# UI&UX — Corporate LMS

Dokumentasi desain untuk tim frontend. Stack frontend mengikuti PRD Bagian 12.1: **Next.js + TypeScript**, styling **Tailwind CSS**, dengan accessible component library.

## Struktur folder

```
UI&UX/
├── README.md
├── tokens/
│   └── tokens.json
└── screens/
    ├── login/Desktop.png
    ├── dashboard/Desktop.png
    ├── pembelajaran-saya/Desktop.png
    └── pustaka-sop/Desktop.png
```

## Status layar

| Layar | Route yang diusulkan | Status | Catatan |
|---|---|---|---|
| Login | `/login` | Final | SSO sebagai jalur utama, email/kata sandi sebagai opsi sekunder (lihat catatan) |
| Dashboard | `/dashboard` | Final | Menu pertama bernama **Dashboard**, bukan Beranda |
| Pembelajaran Saya | `/learning` | Final | Tab Wajib dan Opsional |
| Pustaka SOP | `/sop` | Final | Tabel SOP dengan filter |
| Asesmen | `/assessments` | Belum dibuat | Sketsa sudah ada |
| Kompetensi Saya | `/competencies` | Belum dibuat | Sketsa sudah ada |
| Riwayat | `/history` | Belum dibuat | Sketsa sudah ada |
| Sertifikat | `/certificates` | Belum dibuat | Sketsa sudah ada |
| Tim Saya (Manager) | `/team` | Belum dibuat | Sketsa sudah ada |
| Evaluasi Praktik (Manager, mobile 390×844) | `/evaluations/[id]` | Belum dibuat | Sketsa sudah ada |
| Layar HR dan Superadmin | — | Belum dibuat | Belum disketsa |

## Navigasi

- Urutan menu sidebar: Dashboard, Pembelajaran Saya, Pustaka SOP, Asesmen, Kompetensi Saya, Sertifikat, Riwayat.
- Item aktif memakai latar `#1E3A5F`.
- **Avatar** di kanan header adalah pintu masuk menu akun (belum final, lihat catatan).
- **Keluar** wajib ada (FR-AUTH-002). Di desain saat ini ditempatkan di header setelah avatar. Akan diganti menjadi item di dalam menu akun.

## Design tokens

File sumber: `tokens/tokens.json` (diekspor dari Tokens Studio).

### Typography (font: Inter)

| Nama | Weight | Size / Line height |
|---|---|---|
| Heading/16 | Semi Bold 600 | 16 / 24 |
| Heading/20 | Semi Bold 600 | 20 / 28 |
| Heading/24 | Semi Bold 600 | 24 / 32 |
| Body/14 | Regular 400 | 14 / 20 |
| Label/12 | Medium 500 | 12 / 18 |
| Label/14 | Medium 500 | 14 / 20 |
| Label/14Bold | Bold 700 | 14 / 20 |

### Warna

| Token | Nilai |
|---|---|
| text.primary | `#111827` |
| text.secondary | `#6B7280` |
| text.disabled | `#9CA3AF` |
| brand.navy | `#142B4A` |
| brand.sidebar (item aktif) | `#1E3A5F` |
| action.link | `#2563EB` |
| surface.background | `#FFFFFF` |
| surface.selected | `#EAF1FC` |
| border.default | `#E5E7EB` |
| status.neutralBg | `#F3F4F6` |
| status.successText / successBg | `#15803D` / `#DCFCE7` |
| status.warningText / warningBg | `#B45309` / `#FEF3C7` |
| status.errorText / errorBg | `#B91C1C` / `#FEE2E2` |

### Yang belum ada di tokens.json

- **Radius:** 4 (chip dan input), 6 (panel), 8 (modal), 16 (avatar).
- **Lebar layout:** sidebar 232, sidebar collapsed 64, aside 320, header 56, mobile 390.
- **Spacing:** kelipatan 4 (4, 8, 12, 16, 24, 32).

Nilai di atas perlu dicek ulang di Figma sebelum dipakai, karena belum diekspor dari Tokens Studio.

## Konfigurasi Tailwind (contoh)

```ts
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        text: { primary: '#111827', secondary: '#6B7280', disabled: '#9CA3AF' },
        brand: { navy: '#142B4A', sidebar: '#1E3A5F' },
        action: { link: '#2563EB' },
        surface: { selected: '#EAF1FC' },
        border: { DEFAULT: '#E5E7EB' },
        status: {
          'neutral-bg': '#F3F4F6',
          'success-text': '#15803D', 'success-bg': '#DCFCE7',
          'warning-text': '#B45309', 'warning-bg': '#FEF3C7',
          'error-text': '#B91C1C', 'error-bg': '#FEE2E2',
        },
      },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      fontSize: {
        'heading-16': ['16px', { lineHeight: '24px', fontWeight: '600' }],
        'heading-20': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'heading-24': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'body-14': ['14px', { lineHeight: '20px', fontWeight: '400' }],
        'label-12': ['12px', { lineHeight: '18px', fontWeight: '500' }],
        'label-14': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'label-14-bold': ['14px', { lineHeight: '20px', fontWeight: '700' }],
      },
      borderRadius: { chip: '4px', panel: '6px', modal: '8px' },
    },
  },
};
```

## Komponen yang perlu dibuat

- **Sidebar** (expanded 232px, collapsed 64px), item aktif, dan footer profil.
- **Header** (56px): judul halaman, language switch ID/EN, avatar, tombol Keluar.
- **Chip status:** Wajib, Opsional, Selesai, Terlambat, Aktif, Terkunci.
- **Button:** Primary (navy), Secondary (outline), Text (biru).
- **Row tugas:** judul, meta, jenis, chip status, tenggat, aksi. Lebar kolom harus tetap agar sejajar.
- **Step learning path:** Selesai, Saat ini, Terkunci.
- **Progress bar** (Pembelajaran Saya): 4px, fill navy, track `#E5E7EB`.

## Aturan visual

- Flat: tanpa bayangan, gradien, emoji, atau warna dengan opacity, kecuali dropdown dan modal.
- Radius maksimal 4 untuk elemen kecil, 6 untuk panel.
- Status tidak boleh hanya berupa warna: selalu disertai teks.
- Bahasa Indonesia sebagai default, dengan switch ID/EN.

## Catatan dan keputusan terbuka

1. **Metode login:** PRD hanya menyebut identitas perusahaan (FR-AUTH-001). Belum dipastikan apakah memakai SSO atau email dan kata sandi. Desain saat ini menampilkan keduanya. Perlu konfirmasi ke pembimbing atau tim IT.
2. **Halaman Aktivasi dan Selamat datang** dihapus karena tidak ada di PRD.
3. **Menu akun:** avatar belum berfungsi sebagai dropdown. Akan berisi Profil saya, Preferensi bahasa, dan Keluar.
4. **Label menu:** gunakan **Dashboard** (PRD Bagian 10.2 dan 11.6), bukan Beranda.
5. **Lebar kolom tabel** di Dashboard perlu diverifikasi di Figma sebelum implementasi.
