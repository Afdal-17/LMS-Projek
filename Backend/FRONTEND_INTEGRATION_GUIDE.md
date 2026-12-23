# 🚀 Corporate LMS — Frontend Integration Guide

Dokumen ini ditujukan khusus untuk rekan pengembang frontend (Next.js) yang berkolaborasi pada branch `backend-dev`. Backend dibangun dengan **Laravel 13 REST API** di atas database PostgreSQL.

---

## 🔗 1. Base URL & Standar Koneksi
- **Base URL API**: `http://localhost:8000/api/v1` (sesuaikan dengan environment staging/production).
- **Format Request/Response**: JSON (`Content-Type: application/json`, `Accept: application/json`).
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
   - Mengembalikan token Sanctum / session cookie.
2. **Authenticated Request**:
   - Sertakan header `Authorization: Bearer <token>` atau session cookie Sanctum.
3. **Get Current User & Scope**: `GET /api/v1/users/me`
   - Mengembalikan profil pengguna, role, dan data scope aktif (`global`, `department`, `team`, `personal`).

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
- `GET /api/v1/sops` — Daftar SOP sesuai target/departemen pengguna
- `GET /api/v1/sops/{id}` — Detail SOP & versi aktif (termasuk signed URL PDF)
- `POST /api/v1/sops/{id}/acknowledge` — Konfirmasi membaca/paham SOP (Acknowledgement)

### D. Course & Learning
- `GET /api/v1/courses` — Daftar course (mendukung terjemahan ID/EN)
- `GET /api/v1/courses/{course_id}/lessons` — Daftar lesson dalam course
- `GET /api/v1/learning-paths` — Daftar learning path perusahaan
- `GET /api/v1/learning-assignments` — Penugasan belajar karyawan login

### E. Assessment Engine
- `GET /api/v1/assessments` — Daftar assessment
- `POST /api/v1/assessments/{id}/start` — Memulai attempt ujian (membekukan snapshot soal)
- `POST /api/v1/assessment-attempts/{attemptId}/submit` — Mengirim jawaban ujian & penilaian backend otomatis

### F. Competency & Practical Evaluation
- `GET /api/v1/competencies/me` — Matriks kompetensi & gap analysis pribadi
- `GET /api/v1/evaluations/pending` — Daftar evaluasi praktik tim yang harus dinilai Manager
- `POST /api/v1/evaluations` — Submit penilaian rubrik praktik oleh Manager

### G. Reports & HRIS Sync
- `GET /api/v1/reports/learning` — Laporan metrik pembelajaran
- `GET /api/v1/reports/{report}/export` — Ekspor laporan format CSV/XLSX
- `POST /api/v1/hris/sync` — Memicu sinkronisasi manual HRIS (Superadmin)
- `GET /api/v1/hris/sync-logs` — Riwayat sinkronisasi HRIS

---

## 💡 4. Catatan Penting untuk Frontend
- **Data Scope**: Jangan berasumsi frontend dapat menampilkan seluruh data mentah. Backend menerapkan filter ketat berdasarkan role (Superadmin, HR, Manager, Employee). Tangani respons `403 FORBIDDEN_SCOPE` dengan baik di UI.
- **Bilingual Support**: Kirim header `Accept-Language: id` atau `en` untuk menyesuaikan teks judul course, lesson, dan SOP dari server.
- **File Downloads**: Endpoint file (SOP PDF, Sertifikat) mengembalikan *pre-signed URL* atau stream aman.
