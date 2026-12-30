# 🚀 Corporate LMS — Frontend Integration Guide

Dokumen ini ditujukan khusus untuk rekan pengembang frontend (Next.js) yang berkolaborasi pada branch `backend-dev`. Backend dibangun dengan **Laravel 13 REST API** di atas database PostgreSQL.

---

## 🔗 1. Base URL & Standar Koneksi
- **Base URL API (Frontend Next.js)**: `/api/v1` (di-proxy ke `http://127.0.0.1:8000/api/v1` melalui `next.config.ts` `rewrites()` agar terhindar dari isu IPv6/Apache dan cookie lintas origin).
- **Format Request/Response**: JSON (`Content-Type: application/json`, `Accept: application/json`, `withCredentials: true`).
- **Bahasa**: Header `Accept-Language: id` atau `en` (default `id`) untuk pesan error dan terjemahan dinamis.

### Standard Response Envelope
- **Sukses (200 / 201)**:
  ```json
  {
    "data": { ... },
    "meta": {
      "timestamp": "2026-12-09T10:00:00Z",
      "locale": "id"
    }
  }
  ```
- **Paginated List (200)**:
  ```json
  {
    "data": [ ... ],
    "meta": {
      "current_page": 1,
      "per_page": 20,
      "total": 50,
      "last_page": 3
    }
  }
  ```
- **Error (4xx / 5xx)**:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Pesan error deskriptif.",
      "details": { ... }
    }
  }
  ```

---

## 🔐 2. Autentikasi & Header
1. **Login**: `POST /api/v1/auth/login`
   - Body: `{ "email": "...", "password": "..." }`
   - Mengembalikan `data.user` dan menyetel cookie sesi `laravel-session`.
2. **Authenticated Request**:
   - Sertakan `withCredentials: true` pada Axios/fetch agar cookie sesi terkirim otomatis.
3. **Get Current User & Scope**: `GET /api/v1/users/me`
   - Mengembalikan `{ data: { user, scopes } }` berisi profil pengguna, role, dan cakupan data aktif (`global`, `department`, `team`, `personal`).

---

## 📡 3. Daftar Endpoint Utama Berdasarkan Modul

### A. Auth & Profil
- `POST /api/v1/auth/login` — Login pengguna
- `POST /api/v1/auth/logout` — Logout
- `GET /api/v1/users/me` — Profil user yang sedang login

### B. Organisasi & Karyawan
- `GET /api/v1/employees` — Daftar karyawan (difilter otomatis berdasarkan data scope)
- `GET /api/v1/departments` — Daftar departemen
- `GET /api/v1/positions` — Daftar jabatan

### C. SOP Management
- `GET /api/v1/sops` — Daftar SOP
- `GET /api/v1/sops/{id}` — Detail SOP & riwayat versi
- `GET /api/v1/sop-assignments/my` — SOP published yang menunggu konfirmasi
- `POST /api/v1/sop-versions/{versionId}/acknowledge` — Konfirmasi membaca/paham SOP
- `GET /api/v1/sop-compliance` — Laporan kepatuhan SOP (scope: team/department/global)

### D. Course & Learning
- `GET /api/v1/courses` — Daftar course (mendukung terjemahan ID/EN & filter `status`, `mandatory`)
- `GET /api/v1/courses/{course_id}/lessons` — Daftar lesson dalam course
- `GET /api/v1/learning-paths` — Daftar learning path perusahaan
- `GET /api/v1/learning-assignments` — Penugasan belajar karyawan

### E. Assessment Engine
- `GET /api/v1/assessments` — Daftar assessment
- `POST /api/v1/assessments/{id}/start` — Memulai attempt ujian (membekukan snapshot soal)
- `POST /api/v1/assessment-attempts/{attemptId}/submit` — Mengirim jawaban ujian & penilaian backend otomatis
- `GET /api/v1/assessment-results` — Daftar hasil asesmen (scope: team/department/global)

### F. Competency & Practical Evaluation
- `GET /api/v1/my/competencies` — Capaian kompetensi pribadi
- `GET /api/v1/my/competency-gap` — Gap analysis kompetensi pribadi
- `GET /api/v1/competency-gap/summary` — Ringkasan gap kompetensi organisasi
- `GET /api/v1/practical-evaluations` — Daftar evaluasi praktik
- `POST /api/v1/practical-evaluations` — Buat evaluasi praktik oleh Manager

### G. Reports & HRIS Sync
- `GET /api/v1/reports/{report}/export?format=csv|xlsx` — Ekspor laporan (`certificate-validity`, `hris-sync-status`, `sop-acknowledgement`, `employee-learning-history`)
- `POST /api/v1/hris/sync` — Memicu sinkronisasi manual HRIS (wajib payload `records[]`)
- `GET /api/v1/hris/sync-logs` — Riwayat sinkronisasi HRIS

---

## 💡 4. Catatan Penting untuk Frontend
- **Data Scope**: Jangan berasumsi frontend dapat menampilkan seluruh data mentah. Backend menerapkan filter ketat berdasarkan role (Superadmin, HR, Manager, Employee). Tangani respons `403 FORBIDDEN_SCOPE` dengan baik di UI.
- **Bilingual Support**: Kirim header `Accept-Language: id` atau `en` untuk menyesuaikan teks judul course, lesson, dan SOP dari server.
- **File Downloads**: Endpoint file (SOP PDF, Sertifikat) mengembalikan *pre-signed URL* atau stream aman.
