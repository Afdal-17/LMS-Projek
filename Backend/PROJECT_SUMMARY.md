# Corporate LMS Backend — Project Summary

Corporate LMS Backend adalah platform pembelajaran dan pengelolaan kompetensi internal perusahaan yang dirancang untuk skala di bawah 100 karyawan dengan struktur multi-departemen dan multi-jabatan. Pengerjaan difokuskan 100% pada sisi backend dengan pendekatan *API-first architecture* menggunakan Laravel 13, yang dirancang agar siap diintegrasikan dengan aplikasi frontend (Next.js).

## Tech Stack & Infrastruktur
- **Framework**: Laravel 13 (Modular Monolith)
- **PHP Version**: PHP 8.5 (`C:/xampp/php/php.exe`)
- **Database**: PostgreSQL 16.16 Portable (Port `5433`, database `lms`); template `.env` memakai SQLite untuk pengembangan lokal
- **Autentikasi**: Session & Cookie-based auth (cookie `laravel-session`, tanpa Bearer token)
- **Standar Data**: Primary key menggunakan UUID di seluruh tabel dan tipe data `TIMESTAMPTZ` untuk konsistensi waktu global.

## Cakupan Modul & 45 Tabel ERD
Backend mencakup 45 tabel relasional yang merangkum seluruh spesifikasi PRD:
1. **HRIS Integration**: Sinkronisasi data kepegawaian, jabatan, dan departemen secara otomatis/manual dari HRIS eksternal, dilengkapi pemrosesan *idempotent* dan *sync logs*.
2. **SOP Management**: Manajemen SOP dengan versi dokumen bersifat *immutable* (tidak bisa ditimpa), *embedded PDF viewer* menggunakan *pre-signed URL*, *approval workflow*, serta pencatatan tanda paham (*acknowledgement*).
3. **Course & Learning Content**: Pengelolaan modul kursus, *lessons* berurutan, materi video/dokumen, serta dukungan multi-bahasa.
4. **Assessment & Remedial Engine**: Mesin ujian dengan *question bank* (pilihan ganda, true/false), *server-side timer*, pembekuan *question snapshot* saat ujian dimulai agar histori soal tetap konsisten, serta penugasan remedial otomatis jika peserta gagal.
5. **Practical Evaluation**: Penilaian kompetensi praktik di lapangan oleh Manager menggunakan rubrik terstruktur dan catatan bukti observasi.
6. **Competency Gap & Certification**: Perbandingan otomatis level kompetensi karyawan terhadap standar jabatan, serta penerbitan sertifikat resmi dengan ID verifikasi.

## Keamanan, RBAC, & Data Scope
- **Server-Side Authorization**: Aturan hak akses ditegakkan sepenuhnya di sisi server, bukan hanya menyembunyikan elemen di antarmuka frontend.
- **Role-Based Access Control (RBAC)**: Memisahkan peran Superadmin, HR, Manager, dan Employee.
- **Data Scope Enforcement**: 
  - *Global*: Akses penuh perusahaan (Superadmin/HR).
  - *Department*: Akses terbatas per departemen.
  - *Team*: Akses khusus Manager untuk memantau anggota tim langsung (*direct reports*).
  - *Personal*: Akses data milik sendiri oleh Employee.

## Localization & Bilingual Support
- Mendukung penuh Bahasa Indonesia (`id`) dan Bahasa Inggris (`en`).
- **Header `Accept-Language`**: Server secara otomatis menyesuaikan pesan validasi, pesan *error*, serta teks terjemahan berdasarkan bahasa yang dikirimkan oleh klien.
- **Database Translation**: Konten dinamis (*Course*, *Lesson*, *SOP*) menggunakan tabel terjemahan terpisah (`course_translations`, `lesson_translations`).

## Standar API & Response Envelope
- **Base Path**: `/api/v1` (menyediakan 146 *endpoints* RESTful).
- **Format Sukses (200 / 201)**:
  ```json
  {
    "data": { ... },
    "meta": { "timestamp": "...", "locale": "id" }
  }
  ```
- **Format Error (4xx / 5xx)**:
  ```json
  {
    "error": {
      "code": "ERROR_CODE",
      "message": "Deskripsi error...",
      "details": { ... }
    }
  }
  ```

## Status Pengujian & Kesiapan
- **Unit & Feature Testing**: Seluruh rangkaian tes otomatis dijalankan menggunakan PHPUnit.
- **Hasil**: **28 tests, 163 assertions** lulus (100%).
- **Branch**: Tersedia di `backend-dev`, lengkap dengan dokumentasi teknis (`BACKEND_DOCUMENTATION.md`) dan panduan integrasi frontend (`FRONTEND_INTEGRATION_GUIDE.md`).
