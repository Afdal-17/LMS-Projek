# LMS Frontend

Frontend LMS menggunakan Next.js App Router, TypeScript, dan Tailwind CSS.

## Menjalankan aplikasi

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Sesuaikan
`NEXT_PUBLIC_API_URL` di `.env.local` dengan alamat API backend.

## Stack

- UI: Tailwind CSS, shadcn/ui, Lucide React
- API dan data: Axios, TanStack Query
- Form dan validasi: React Hook Form, Zod, `@hookform/resolvers`
- Grafik: Recharts
- Internasionalisasi: next-intl

TanStack Query sudah tersedia melalui `Providers` pada root layout. Gunakan
instance Axios dari `src/lib/api.ts` untuk request API. Komponen shadcn/ui dapat
ditambahkan sesuai kebutuhan dengan `npx shadcn@latest add <component>`.

## Halaman login

Route `/` mengarah ke `/login`. Form memiliki validasi lokal dan switch bahasa
Indonesia/Inggris; autentikasi email terhubung ke `POST /api/v1/auth/login`
(session cookie `laravel-session`), sedangkan SSO masih menunggu penyedia
identitas perusahaan.

## Dashboard

Route `/dashboard` menampilkan ringkasan tugas, status kompetensi, Learning
path, dan video tutorial. Data diambil dari API (`/dashboard/stats`,
`/learning-assignments`, `/sop-assignments/my`, `/courses`); aksi tertentu
(mis. menandai tugas selesai) masih menampilkan pemberitahuan karena belum
tersambung ke API.

## Perintah

```bash
npm run dev
npm run lint
npm run build
```
