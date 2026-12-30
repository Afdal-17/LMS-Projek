# 📘 Corporate LMS — Backend API Documentation

**Project:** Corporate LMS (LMS-Projek)  
**Backend:** Laravel 13 + PostgreSQL 16.16 (portable, port `5433`)  
**Base Path:** `/api/v1`  
**Auth:** Laravel Session & Cookie (same-origin via proxy Next.js)  
**Branch:** `backend-dev`  
**Status:** Active Development — siap untuk integrasi frontend

---

## 🌐 Base URL

### Development (localhost / LAN)
```
http://localhost:8000/api/v1
http://<IP-LAN>:8000/api/v1
```

Contoh IP LAN kamu saat ini: `http://192.168.102.34:8000/api/v1`

---

## 📨 Response Envelope (Standard)

Seluruh response sukses menggunakan envelope:

```json
{
  "data": { ... },
  "meta": {
    "total": 100,
    "per_page": 15,
    "current_page": 1,
    "last_page": 7,
    "timestamp": "2026-12-08T10:00:00Z"
  }
}
```

Response error:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validasi gagal",
    "details": {
      "email": ["Email wajib diisi."]
    }
  }
}
```

---

## 🔐 Authentication

Semua endpoint memerlukan autentikasi **session/cookie** (`laravel-session`) kecuali yang disebutkan. Login menyetel cookie sesi; kirim `withCredentials: true` pada setiap request. Dalam pengembangan Next.js, cookie sama origin karena `/api/v1/*` di-proxy ke backend (`rewrites`).

**Header request:**
```
Accept: application/json
Content-Type: application/json
Accept-Language: id | en
```

### Auth Endpoints

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `POST` | `/auth/login` | — | Login, setel cookie sesi + kirim `data.user` |
| `POST` | `/auth/logout` | `auth` | Logout / hapus sesi aktif |
| `GET` | `/users/me` | `auth` | Data user login + `scopes` cakupan aktif |

---

## 🏢 Organization & Employee

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/employees` | `auth`, `scope:personal` | List karyawan (batasan scope data) |
| `GET` | `/departments` | `auth`, `scope:personal` | List departemen |
| `GET` | `/positions` | `auth`, `scope:personal` | List jabatan |

---

## 🔄 HRIS Integration

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `POST` | `/hris/sync` | `auth`, `permission:hris.sync` | Sinkronisasi data karyawan dari HRIS |
| `GET` | `/hris/sync-logs` | `auth`, `permission:hris.view_logs` | Lihat log sinkronisasi HRIS |

---

## 📜 Certificate (Sertifikasi)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/certificates/verify/{verificationId}` | — | Verifikasi publik sertifikat |
| `GET` | `/certificates` | `auth`, `scope:personal`, `permission:certificate.view_own` | Lihat sertifikat milik sendiri |
| `POST` | `/certificates` | `auth`, `permission:certificate.manage` | Terbitkan sertifikat baru |
| `GET` | `/certificates/{id}/download` | `auth`, `scope:personal` | Unduh file sertifikat |
| `GET` | `/certificates/{id}/file` | `signed` | Akses file sertifikat (signed URL) |
| `POST` | `/certificates/{id}/revoke` | `auth`, `permission:certificate.manage` | Cabut/nonaktifkan sertifikat |

---

## 📋 Audit & Reporting

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/audit-logs` | `auth`, `permission:system.audit_logs` | Lihat audit trail sistem |
| `GET` | `/reports/{report}/export` | `auth`, `scope:personal`, `permission:reports.export` | Ekspor laporan (CSV/XLSX) |

---

## 🔔 Notifications

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/notifications` | `auth` | Daftar notifikasi user |
| `POST` | `/notifications/{id}/read` | `auth` | Tandai notifikasi sudah dibaca |

---

## 📄 SOP Management

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/sops` | `auth`, `permission:sop.view` | Daftar SOP |
| `GET` | `/sop-categories` | `auth`, `permission:sop.view` | Daftar kategori SOP (kode, nama, risiko, jumlah SOP) |
| `POST` | `/sops` | `auth`, `permission:sop.manage` | Buat SOP baru |
| `GET` | `/sops/{id}` | `auth`, `permission:sop.view` | Detail SOP |
| `PATCH` | `/sops/{id}` | `auth`, `permission:sop.manage` | Edit SOP |
| `POST` | `/sops/{id}/archive` | `auth`, `permission:sop.manage` | Arsipkan SOP |
| `GET` | `/sops/{id}/compliance` | `auth`, `permission:sop.manage` | Laporan compliance SOP |
| `POST` | `/sops/{id}/versions` | `auth`, `permission:sop.manage` | Buat versi baru SOP |
| `POST` | `/sops/{id}/versions/{versionId}/submit` | `auth`, `permission:sop.manage` | Ajukan versi untuk review |
| `POST` | `/sops/{id}/versions/{versionId}/approve` | `auth`, `permission:sop.manage` | Setujui versi SOP |
| `POST` | `/sops/{id}/versions/{versionId}/publish` | `auth`, `permission:sop.manage` | Terbitkan versi SOP |
| `GET` | `/sops/{id}/versions/{versionId}/download` | `auth`, `permission:sop.view` | Unduh versi SOP |
| `GET` | `/sops/{id}/versions/{versionId}/file` | `signed` | Akses file versi SOP (signed URL) |

---

## ✅ SOP Acknowledgement

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/sop-assignments/my` | `auth`, `permission:sop.view` | Daftar assignment SOP saya |
| `POST` | `/sop-versions/{versionId}/acknowledge` | `auth`, `permission:sop.acknowledge` | Akui SOP versi tertentu |

---

## 📝 Assessment Management

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/assessments` | `auth` | Daftar assessment |
| `POST` | `/assessments` | `auth`, `permission:assessment.manage` | Buat assessment baru |
| `GET` | `/assessments/{id}` | `auth` | Detail assessment |
| `POST` | `/assessments/{id}/start` | `auth`, `scope:personal` | Mulai attempt assessment |
| `GET` | `/assessments/{id}/attempts` | `auth`, `scope:personal` | Lihat history attempt |
| `POST` | `/assessment-attempts/{attemptId}/submit` | `auth`, `scope:personal` | Submit jawaban assessment |
| `PATCH` | `/assessments/{id}` | `auth`, `permission:assessment.manage` | Ubah assessment |
| `DELETE` | `/assessments/{id}` | `auth`, `permission:assessment.manage` | Hapus assessment |
| `GET` | `/assessment-results` | `auth`, `scope:team` | Hasil asesmen (scope team/department/global) |

---

## 📚 Course & Content (FR-CONT)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/courses` | `auth`, `permission:course.view` | Daftar kursus |
| `POST` | `/courses` | `auth`, `permission:course.manage` | Buat kursus |
| `POST` | `/courses/{id}/publish` | `auth`, `permission:course.manage` | Publikasikan kursus |
| `POST` | `/courses/{id}/archive` | `auth`, `permission:course.manage` | Arsipkan kursus |
| `GET` | `/courses/{course_id}/lessons` | `auth`, `permission:course.view` | Daftar lesson |
| `POST` | `/courses/{course_id}/lessons` | `auth`, `permission:course.manage` | Buat lesson |
| `GET` | `/lessons/{id}` | `auth`, `permission:course.view` | Detail lesson |
| `PATCH` | `/lessons/{id}` | `auth`, `permission:course.manage` | Update lesson |
| `POST` | `/lessons/{id}/publish` | `auth`, `permission:course.manage` | Publikasikan lesson |
| `POST` | `/lessons/{id}/archive` | `auth`, `permission:course.manage` | Arsipkan lesson |
| `GET` | `/lessons/{lesson_id}/materials` | `auth`, `permission:course.view` | Daftar materi |
| `POST` | `/lessons/{lesson_id}/materials` | `auth`, `permission:course.manage` | Tambah materi |
| `GET` | `/materials/{id}` | `auth`, `permission:course.view` | Detail materi |
| `PATCH` | `/materials/{id}` | `auth`, `permission:course.manage` | Update materi |
| `DELETE` | `/materials/{id}` | `auth`, `permission:course.manage` | Hapus materi |
| `GET` | `/materials/{id}/file` | `signed` | Unduh berkas materi (signed URL) |
| `GET` | `/my/course-progress` | `auth`, `scope:personal` | Progress kursus sendiri |
| `GET` | `/my/course-progress/{course_id}` | `auth`, `scope:personal` | Detail progress kursus |
| `POST` | `/my/course-progress` | `auth`, `scope:personal` | Catat progress kursus |
| `PATCH` | `/my/course-progress/{course_id}` | `auth`, `scope:personal` | Update progress kursus |
| `GET` | `/my/lesson-progress` | `auth`, `scope:personal` | Progress lesson sendiri |
| `POST` | `/my/lesson-progress` | `auth`, `scope:personal` | Catat progress lesson |
| `PATCH` | `/my/lesson-progress/{lesson_id}` | `auth`, `scope:personal` | Update progress + resume video |

## 🧭 Learning Path & Assignment (FR-LP)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/learning-paths` | `auth`, `permission:learning_path.view` | Daftar learning path |
| `POST` | `/learning-paths` | `auth`, `permission:learning_path.manage` | Buat learning path |
| `GET` | `/learning-paths/{id}` | `auth`, `permission:learning_path.view` | Detail learning path |
| `PATCH` | `/learning-paths/{id}` | `auth`, `permission:learning_path.manage` | Update learning path |
| `POST` | `/learning-paths/{id}/activate` | `auth`, `permission:learning_path.manage` | Aktifkan path |
| `POST` | `/learning-paths/{id}/deactivate` | `auth`, `permission:learning_path.manage` | Nonaktifkan path |
| `GET` | `/learning-paths/{path_id}/items` | `auth`, `permission:learning_path.view` | Daftar item (urutan & prasyarat) |
| `POST` | `/learning-paths/{path_id}/items` | `auth`, `permission:learning_path.manage` | Tambah item |
| `PATCH` | `/learning-paths/{path_id}/items/{item_id}` | `auth`, `permission:learning_path.manage` | Update item |
| `DELETE` | `/learning-paths/{path_id}/items/{item_id}` | `auth`, `permission:learning_path.manage` | Hapus item |
| `GET` | `/learning-assignments` | `auth`, `scope:personal` | Daftar penugasan belajar |
| `POST` | `/learning-assignments` | `auth`, `permission:learning_assignment.manage` | Buat penugasan |
| `GET` | `/learning-assignments/{id}` | `auth`, `scope:personal` | Detail penugasan |
| `PATCH` | `/learning-assignments/{id}` | `auth`, `scope:personal` | Update penugasan |
| `DELETE` | `/learning-assignments/{id}` | `auth`, `permission:learning_assignment.manage` | Hapus penugasan |
| `POST` | `/learning-assignments/{id}/mark-completed` | `auth`, `scope:personal` | Tandai selesai |

## 🧪 Practical Evaluation (FR-PE)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/practical-evaluations` | `auth`, `permission:practical_evaluation.view` | Daftar evaluasi praktik |
| `POST` | `/practical-evaluations` | `auth`, `permission:practical_evaluation.manage` | Buat evaluasi |
| `GET` | `/practical-evaluations/{id}` | `auth`, `permission:practical_evaluation.view` | Detail evaluasi |
| `PATCH` | `/practical-evaluations/{id}` | `auth`, `permission:practical_evaluation.manage` | Update evaluasi |
| `DELETE` | `/practical-evaluations/{id}` | `auth`, `permission:practical_evaluation.manage` | Hapus evaluasi |
| `POST` | `/practical-evaluations/{id}/submit` | `auth`, `permission:practical_evaluation.manage` | Submit hasil evaluasi |
| `POST` | `/practical-evaluations/{id}/publish` | `auth`, `permission:practical_evaluation.manage` | Publikasikan hasil |
| `POST` | `/practical-evaluations/{id}/schedule-re-evaluation` | `auth`, `permission:practical_evaluation.manage` | Jadwalkan evaluasi ulang |
| `GET` | `/evaluation-rubrics` | `auth`, `permission:evaluation_rubric.view` | Daftar rubrik |
| `POST` | `/evaluation-rubrics` | `auth`, `permission:evaluation_rubric.manage` | Buat rubrik |
| `GET` | `/evaluation-rubrics/{id}` | `auth`, `permission:evaluation_rubric.view` | Detail rubrik |
| `PATCH` | `/evaluation-rubrics/{id}` | `auth`, `permission:evaluation_rubric.manage` | Update rubrik |
| `DELETE` | `/evaluation-rubrics/{id}` | `auth`, `permission:evaluation_rubric.manage` | Hapus rubrik |

## 🎯 Competency & Gap Analysis (FR-COMP)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/competencies` | `auth`, `permission:competency.view` | Daftar master kompetensi (`?with_levels=1`, `?q=`) |
| `POST` | `/competencies` | `auth`, `permission:competency.manage` | Buat kompetensi (+ level nested) |
| `GET` | `/competencies/{id}` | `auth`, `permission:competency.view` | Detail kompetensi + level |
| `PATCH` | `/competencies/{id}` | `auth`, `permission:competency.manage` | Update kompetensi |
| `DELETE` | `/competencies/{id}` | `auth`, `permission:competency.manage` | Hapus kompetensi |
| `GET` | `/competencies/{competency_id}/levels` | `auth`, `permission:competency.view` | Daftar level |
| `POST` | `/competencies/{competency_id}/levels` | `auth`, `permission:competency.manage` | Tambah level |
| `PATCH` | `/competencies/{competency_id}/levels/{level_id}` | `auth`, `permission:competency.manage` | Update level |
| `DELETE` | `/competencies/{competency_id}/levels/{level_id}` | `auth`, `permission:competency.manage` | Hapus level |
| `GET` | `/positions/{position_id}/competencies` | `auth`, `permission:competency.view` | Syarat kompetensi posisi |
| `POST` | `/positions/{position_id}/competencies` | `auth`, `permission:competency.manage` | Tambah syarat kompetensi posisi |
| `PATCH` | `/positions/{position_id}/competencies/{id}` | `auth`, `permission:competency.manage` | Update syarat kompetensi |
| `DELETE` | `/positions/{position_id}/competencies/{id}` | `auth`, `permission:competency.manage` | Hapus syarat kompetensi |
| `GET` | `/my/competencies` | `auth`, `scope:personal` | Kompetensi diri sendiri |
| `GET` | `/employees/{employee_id}/competencies` | `auth`, `permission:competency.view` | Kompetensi karyawan |
| `PUT` | `/employees/{employee_id}/competencies/{competency_id}` | `auth`, `permission:competency.manage` | Catat capaian (auto gap status + riwayat) |
| `GET` | `/employees/{employee_id}/competencies/{competency_id}/history` | `auth`, `permission:competency.view` | Riwayat perubahan level |
| `GET` | `/my/competency-gap` | `auth`, `scope:personal` | Gap analysis diri sendiri |
| `GET` | `/employees/{employee_id}/competency-gap` | `auth`, `permission:competency.view` | Gap analysis karyawan vs posisi |
| `GET` | `/competency-gap/summary` | `auth`, `permission:competency.view` | Ringkasan gap (`?department_id=`, `?position_id=`) |

> **Gap status** hasil `PUT` capaian otomatis dihitung: `gap` (di bawah syarat), `met` (sesuai), `exceeded` (melebihi), `developing` (belum ada syarat posisi). Ringkasan menyertakan `readiness_percent` per karyawan/departemen.

---

## 🏗️ Organization Management (CRUD)

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|-----------|-----------|
| `GET` | `/departments` | `auth` | Daftar departemen |
| `POST` | `/departments` | `auth`, `permission:org.manage_departments` | Buat departemen (`external_hris_id` wajib, unik) |
| `PATCH` | `/departments/{id}` | `auth`, `permission:org.manage_departments` | Ubah departemen |
| `DELETE` | `/departments/{id}` | `auth`, `permission:org.manage_departments` | Hapus departemen (409 bila masih ada karyawan/jabatan) |
| `GET` | `/positions` | `auth` | Daftar jabatan |
| `POST` | `/positions` | `auth`, `permission:org.manage_positions` | Buat jabatan (`external_hris_id` wajib, unik) |
| `PATCH` | `/positions/{id}` | `auth`, `permission:org.manage_positions` | Ubah jabatan |
| `DELETE` | `/positions/{id}` | `auth`, `permission:org.manage_positions` | Hapus jabatan (409 bila masih dipakai karyawan) |
| `POST` | `/employees` | `auth`, `permission:org.manage_employees` | Tambah karyawan manual |
| `PATCH` | `/employees/{id}` | `auth`, `permission:org.manage_employees` | Ubah data karyawan |
| `DELETE` | `/employees/{id}` | `auth`, `permission:org.manage_employees` | Hapus karyawan (409 bila terikat SOP/penilaian) |

---

## 👥 System: Users, Roles & Permissions

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|-----------|-----------|
| `GET` | `/users` | `auth`, `permission:system.users` | Daftar akun + peran (paginated) |
| `POST` | `/users` | `auth`, `permission:system.users` | Buat akun (`email`, `password` min 8, `role_codes[]`) |
| `PATCH` | `/users/{id}` | `auth`, `permission:system.users` | Ubah akun (email, password, bahasa, `is_active`, `role_codes[]`) |
| `POST` | `/users/{id}/toggle-status` | `auth`, `permission:system.users` | Aktifkan / nonaktifkan akun |
| `GET` | `/roles` | `auth`, `permission:system.roles_permissions` | Daftar peran + permission |
| `POST` | `/roles` | `auth`, `permission:system.roles_permissions` | Buat peran (`name` wajib; `code` slug otomatis; `permission_codes[]`) |
| `PATCH` | `/roles/{id}` | `auth`, `permission:system.roles_permissions` | Ubah peran (`name`, `description`, `default_scope`, `permission_codes[]`) |
| `GET` | `/permissions` | `auth`, `permission:system.roles_permissions` | Daftar seluruh permission (untuk panel RBAC) |

---

## ⚙️ System Settings

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|-----------|-----------|
| `GET` | `/system-settings` | `auth`, `permission:system.settings` | Daftar pengaturan sistem |
| `PUT` | `/system-settings/{key}` | `auth`, `permission:system.settings` | Ubah / buat satu pengaturan (`value` wajib) |

---

## 🔄 HRIS Field Mapping

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|-----------|-----------|
| `GET` | `/hris/field-mappings` | `auth`, `permission:hris.view_logs` | Daftar pemetaan field HRIS → LMS |
| `POST` | `/hris/field-mappings` | `auth`, `permission:hris.sync` | Tambah pemetaan (`hris_field` unik) |
| `PATCH` | `/hris/field-mappings/{id}` | `auth`, `permission:hris.sync` | Ubah pemetaan |
| `DELETE` | `/hris/field-mappings/{id}` | `auth`, `permission:hris.sync` | Hapus pemetaan |

---

## 🏅 Certificate Templates

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|-----------|-----------|
| `GET` | `/certificate-templates` | `auth`, `permission:certificate.manage` | Daftar template sertifikat |
| `POST` | `/certificate-templates` | `auth`, `permission:certificate.manage` | Buat template (`code` unik, `template_storage_key`) |
| `PATCH` | `/certificate-templates/{id}` | `auth`, `permission:certificate.manage` | Ubah template |
| `DELETE` | `/certificate-templates/{id}` | `auth`, `permission:certificate.manage` | Hapus template (409 bila sudah dipakai sertifikat) |

---

## 📊 Dashboard, History & SOP Compliance

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/dashboard/stats` | `auth`, `scope:personal` | Metrik dashboard sesuai **role** pengguna (`superadmin`/`hr`/`manager`/`employee`), dihitung dalam scope data aktif |
| `GET` | `/my/history` | `auth`, `scope:personal` | Feed aktivitas pribadi (asesmen, kursus, SOP) |
| `GET` | `/sop-compliance` | `auth`, `scope:team` | Laporan kepatuhan SOP (scope team/department/global) |

---

## 🔒 Data Scope (RBAC)

Scope akses data di enforce di sisi **server**:

| Scope | Akses |
|-------|-------|
| `Global` | Seluruh data perusahaan (Superadmin, HR) |
| `Department` | Data departemen tertentu |
| `Team` | Direct reports / tim yang ditetapkan (Manager) |
| `Personal` | Data milik user sendiri (Employee) |

---

## ⚡ Contoh Request (cURL)

### Login (simpan cookie sesi ke file)
```bash
curl -X POST http://192.168.102.34:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{"email":"admin@lms.local","password":"password"}'
```

### GET SOP (dengan cookie sesi)
```bash
curl -X GET http://192.168.102.34:8000/api/v1/sops \
  -b cookies.txt \
  -H "Accept: application/json"
```

### Start Assessment
```bash
curl -X POST http://192.168.102.34:8000/api/v1/assessments/1/start \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "Accept: application/json"
```

---

## 🛡️ CORS

Origin yang diizinkan: `http://localhost:3000` dan `http://127.0.0.1:3000` dengan `supports_credentials: true`.  
Path yang diizinkan: `api/*`, `sanctum/csrf-cookie`, `/api/v1/*`.

> Dalam pengembangan Next.js, frontend memakai proxy same-origin (`rewrites` → `127.0.0.1:8000`), sehingga request lintas origin tidak terjadi. Daftar origin di atas berlaku bila frontend diakses langsung di port 3000.

---

## 🧪 Testing

Backend sudah diuji dengan PHPUnit:

```bash
cd Backend
C:/xampp/php/php.exe artisan test
```

Hasil terakhir: **28 tests, 163 assertions, semua passed.**

---

## 📂 Struktur Folder Penting

```
Backend/
├── app/
│   ├── Http/Controllers/          # Controllers per modul
│   ├── Http/Middleware/           # EnforceDataScope, EnsurePermission, SetLocale
│   ├── Models/                    # 45 Eloquent Models (UUID PK)
│   ├── Services/                  # Business logic (SopWorkflow, Assessment, HrisSync, dll)
│   └── Providers/AppServiceProvider.php
├── database/
│   ├── migrations/                # 45 tabel ERD
│   └── seeders/                   # Data dummy & role permission
├── lang/
│   ├── id/api.php                 # Bahasa Indonesia
│   └── en/api.php                 # Bahasa Inggris
├── routes/api.php                 # Semua endpoint API /api/v1
├── config/cors.php                # Konfigurasi CORS
├── config/database.php            # Konfigurasi database (PostgreSQL/SQLite via DB_CONNECTION)
└── .env                           # Konfigurasi rahasia (tidak di-commit)
```

---

## 🚀 Menjalankan Server (Opsi 1 — LAN)

```bash
cd "C:/Users/Sechio/Documents/LMS/LMS-Projek/Backend"
C:/xampp/php/php.exe artisan serve --host=0.0.0.0 --port=8000
```

Akses dari laptop teman (jaringan WiFi sama):
```
http://192.168.102.34:8000/api/v1
```

> ⚠️ Pastikan PostgreSQL portable (port `5433`) tetap menyala dan laptop tidak masuk sleep.

---

*Dokumentasi ini mencakup seluruh endpoint aktif, termasuk modul Course, Learning Path, Practical Evaluation, dan Competency.*
