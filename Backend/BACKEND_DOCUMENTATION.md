# 📘 Corporate LMS — Complete Backend Documentation

**Project:** Corporate LMS (LMS-Projek)  
**Backend:** Laravel 13 (PHP 8.5) + PostgreSQL 16.16  
**Branch:** `backend-dev`  
**Database:** `lms` @ `127.0.0.1:5433` (PostgreSQL portable)  
**Auth:** Session & Cookie-based (lihat §5.1)  
**API Base Path:** `/api/v1`  
**Status:** Active Development — siap untuk integrasi frontend

---

## 1. 📋 Ringkasan Proyek

Corporate LMS adalah platform pembelajaran dan pengelolaan kompetensi internal untuk perusahaan dengan kurang dari 100 karyawan. Backend dibangun sebagai **Laravel Modular Monolith** dengan arsitektur terpisah dari frontend (API-first).

Tujuan utama backend:
- Menyediakan API RESTful standar untuk frontend Next.js (dikerjakan rekan tim)
- Mengelola 45 tabel ERD sesuai PRD v1.0
- Menerapkan RBAC dengan server-side data scope
- Mengintegrasikan HRIS eksternal via API
- Mengelola SOP versi immutable, assessment, sertifikasi, dan audit trail

---

## 2. 🛠️ Tech Stack

| Layer | Teknologi | Versi | Lokasi |
|-------|-----------|-------|--------|
| Language | PHP | 8.5 | `C:/xampp/php/php.exe` |
| Framework | Laravel | 13.x | `Backend/` |
| Database | PostgreSQL / SQLite | 16.16 (port 5433) / SQLite | `Backend/.env` (`DB_CONNECTION`) |
| Auth | Session & Cookie Auth | — | `Backend/bootstrap/app.php` (`StartSession` pada grup `api`) |
| Cache/Queue | Database driver | — | `Backend/config/cache.php`, `queue.php` |
| Localization | PHP lang files | — | `Backend/lang/id/`, `Backend/lang/en/` |
| Testing | PHPUnit | — | `Backend/tests/` |
| Dependency | Composer | — | `C:/ProgramData/ComposerSetup/bin/composer.phar` |

---

## 3. 🏗️ Arsitektur & Struktur Folder

```
Backend/
├── app/
│   ├── Console/Commands/
│   │   ├── ExpireCertificates.php
│   │   └── HrisAutoSync.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Auth/AuthController.php
│   │   │   ├── Certification/CertificateController.php
│   │   │   ├── Hris/HrisSyncController.php
│   │   │   ├── Audit/AuditLogController.php
│   │   │   ├── Reports/ReportController.php
│   │   │   ├── Sop/SopController.php
│   │   │   ├── Sop/SopAcknowledgementController.php
│   │   │   ├── Assessment/AssessmentController.php
│   │   │   ├── Organization/EmployeeController.php
│   │   │   ├── Organization/DepartmentController.php
│   │   │   ├── Organization/PositionController.php
│   │   │   └── NotificationController.php
│   │   └── Middleware/
│   │       ├── EnforceDataScope.php
│   │       ├── EnsurePermission.php
│   │       └── SetLocale.php
│   ├── Jobs/
│   │   ├── GenerateCertificate.php
│   │   └── ProcessHrisSync.php
│   ├── Models/                    # 45 Eloquent Models (UUID PK)
│   ├── Providers/AppServiceProvider.php
│   ├── Services/
│   │   ├── Assessment/AssessmentService.php
│   │   ├── Audit/AuditLogger.php
│   │   ├── Certification/CertificateService.php
│   │   ├── Certification/CertificatePdfGenerator.php
│   │   ├── Hris/HrisSyncService.php
│   │   ├── Learning/AssignmentEngine.php
│   │   ├── Reports/ReportService.php
│   │   ├── Reports/ScopeFilter.php
│   │   ├── Reports/XlsxWriter.php
│   │   └── Sop/SopWorkflowService.php
│   └── Support/Localized.php
├── bootstrap/
│   ├── app.php
│   └── providers.php
├── config/
│   ├── app.php
│   ├── auth.php
│   ├── cache.php
│   ├── cors.php
│   ├── database.php
│   ├── filesystems.php
│   ├── logging.php
│   ├── mail.php
│   ├── queue.php
│   ├── services.php
│   └── session.php
├── database/
│   ├── migrations/                # 45 tabel ERD
│   ├── factories/UserFactory.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── RolePermissionSeeder.php
│       ├── UserEmployeeSeeder.php
│       ├── DepartmentSeeder.php
│       ├── PositionSeeder.php
│       ├── SopCategorySeeder.php
│       ├── CertificateTemplateSeeder.php
│       ├── HrisFieldMappingSeeder.php
│       └── AssessmentSeeder.php
├── lang/
│   ├── id/
│   │   ├── api.php
│   │   └── validation.php
│   └── en/
│       └── api.php
├── routes/
│   ├── api.php                    # Semua endpoint /api/v1
│   ├── web.php
│   └── console.php
├── tests/
│   ├── Feature/
│   │   ├── AssessmentTest.php
│   │   ├── BackendIntegrityTest.php
│   │   ├── CompetencyTest.php
│   │   ├── CourseApiTest.php
│   │   ├── DashboardEndpointsTest.php
│   │   ├── SystemManagementTest.php
│   │   └── ExampleTest.php
│   └── Unit/
│       └── ExampleTest.php
├── .env.example
├── .gitignore
├── artisan
├── composer.json
├── composer.lock
├── phpunit.xml
├── vite.config.js
└── API_DOCUMENTATION.md
```

---

## 4. 🗄️ Database Schema (45 Tabel)

Semua tabel menggunakan **UUID** sebagai primary key dan **TIMESTAMPTZ** untuk timestamp.

### 4.1 Identity & Auth
| Tabel | Deskripsi |
|-------|-----------|
| `users` | Akun pengguna sistem |
| `roles` | Role (Superadmin, HR, Manager, Employee) |
| `permissions` | Izin akses fitur |
| `role_permissions` | Pivot role ↔ permission |
| `user_roles` | Pivot user ↔ role |

### 4.2 Organization & HRIS
| Tabel | Deskripsi |
|-------|-----------|
| `employees` | Data karyawan (ref HRIS ID) |
| `departments` | Departemen organisasi |
| `positions` | Jabatan / posisi |
| `employee_managers` | Hubungan manager ↔ reporte |
| `hris_field_mappings` | Mapping field HRIS eksternal |
| `hris_sync_logs` | Log sinkronisasi HRIS |

### 4.3 SOP Management
| Tabel | Deskripsi |
|-------|-----------|
| `sop_categories` | Kategori SOP |
| `sops` | Metadata SOP (kode, owner, versi) |
| `sop_versions` | Versi SOP (immutable) |
| `sop_targets` | Target departemen/jabatan/karyawan |
| `sop_approvals` | Workflow approval versi SOP |
| `sop_acknowledgements` | Acknowledgement karyawan terhadap SOP |

### 4.4 Learning Content
| Tabel | Deskripsi |
|-------|-----------|
| `courses` | Kursus / materi pembelajaran |
| `course_translations` | Terjemahan course (ID/EN) |
| `lessons` | Lesson dalam course |
| `lesson_translations` | Terjemahan lesson |
| `learning_materials` | File/materi pendukung |
| `learning_paths` | Jalur pembelajaran |
| `learning_path_items` | Item dalam learning path |
| `learning_assignments` | Assignment ke karyawan |
| `course_progress` | Progres kursus karyawan |
| `lesson_progress` | Progres lesson karyawan |

### 4.5 Assessment
| Tabel | Deskripsi |
|-------|-----------|
| `assessments` | Ujian / kuesioner |
| `questions` | Soal ujian |
| `question_options` | Pilihan jawaban (MCQ/TF) |
| `assessment_attempts` | Percobaan ujian karyawan |
| `assessment_answers` | Jawaban karyawan per attempt |

### 4.6 Competency & Practical Evaluation
| Tabel | Deskripsi |
|-------|-----------|
| `competencies` | Definisi kompetensi |
| `competency_levels` | Level kompetensi |
| `position_competencies` | Standar kompetensi per jabatan |
| `employee_competencies` | Kompetensi yang dimiliki karyawan |
| `evaluation_rubrics` | Rubrik penilaian praktik |
| `practical_evaluations` | Evaluasi praktik oleh manager |
| `practical_evaluation_items` | Item evaluasi per rubrik |
| `competency_history` | Histori perubahan kompetensi |

### 4.7 Certification & Audit
| Tabel | Deskripsi |
|-------|-----------|
| `certificate_templates` | Template sertifikat |
| `certificates` | Sertifikat yang diterbitkan |
| `audit_logs` | Audit trail semua aksi sensitif |
| `notifications` | Notifikasi sistem |
| `system_settings` | Konfigurasi sistem |

---

## 5. 🔐 Authentication & RBAC

### 5.1 Authentication
- Menggunakan **Session & Cookie-based Authentication** (middleware `EncryptCookies` + `StartSession` pada grup `api` di `bootstrap/app.php`)
- Endpoint login: `POST /api/v1/auth/login` (mengembalikan `data.user` + cookie `laravel-session`)
- Request terautentikasi dari browser/Next.js menggunakan `withCredentials: true` (via same-origin rewrite `/api/v1/*` → `http://127.0.0.1:8000/api/v1/*`)

### 5.2 Roles
| Role | Kode | Akses |
|------|------|-------|
| Superadmin | `superadmin` | Akses global seluruh sistem |
| HR | `hr` | Manajemen pembelajaran, SOP, laporan organisasi |
| Manager | `manager` | Monitoring tim, evaluasi praktik |
| Employee | `employee` | Akses data pribadi & konten yang diotorisasi |

### 5.3 Permissions
Contoh permission: `sop.view`, `sop.manage`, `hris.sync`, `certificate.manage`, `assessment.manage`, `system.audit_logs`, `reports.export`, dll.

### 5.4 Data Scope (Server-Side)
Scope data diterapkan di middleware `EnforceDataScope`:

| Scope | Cakupan | Digunakan Oleh |
|-------|---------|----------------|
| `Global` | Seluruh data perusahaan | Superadmin, HR |
| `Department` | Departemen tertentu | HR, Manager |
| `Team` | Direct reports / tim | Manager |
| `Personal` | Data milik sendiri | Employee |

Middleware memastikan operasi baca dan tulis hanya pada data yang diizinkan scope-nya. Menyembunyikan menu di frontend **bukan** mekanisme authorization yang cukup.

---

## 6. 🌐 API Endpoints (Lengkap)

Semua endpoint menggunakan prefix `/api/v1`.

### 6.1 Authentication
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `POST` | `/auth/login` | — | Login, setel cookie sesi + `data.user` |
| `POST` | `/auth/logout` | `auth` | Logout |
| `GET` | `/users/me` | `auth` | Data user login |

### 6.2 Organization & Employees
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/employees` | `auth`, `scope:personal` | List karyawan |
| `POST` | `/employees` | `auth`, `permission:org.manage_employees` | Tambah karyawan manual |
| `PATCH` | `/employees/{id}` | `auth`, `permission:org.manage_employees` | Ubah karyawan |
| `DELETE` | `/employees/{id}` | `auth`, `permission:org.manage_employees` | Hapus karyawan (409 bila terikat SOP/penilaian) |
| `GET` | `/departments` | `auth`, `scope:personal` | List departemen |
| `POST` | `/departments` | `auth`, `permission:org.manage_departments` | Buat departemen (`external_hris_id` wajib) |
| `PATCH` | `/departments/{id}` | `auth`, `permission:org.manage_departments` | Ubah departemen |
| `DELETE` | `/departments/{id}` | `auth`, `permission:org.manage_departments` | Hapus departemen (409 bila masih terpakai) |
| `GET` | `/positions` | `auth`, `scope:personal` | List jabatan |
| `POST` | `/positions` | `auth`, `permission:org.manage_positions` | Buat jabatan (`external_hris_id` wajib) |
| `PATCH` | `/positions/{id}` | `auth`, `permission:org.manage_positions` | Ubah jabatan |
| `DELETE` | `/positions/{id}` | `auth`, `permission:org.manage_positions` | Hapus jabatan (409 bila masih terpakai) |

### 6.3 HRIS Integration
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `POST` | `/hris/sync` | `auth`, `permission:hris.sync` | Sync data dari HRIS |
| `GET` | `/hris/sync-logs` | `auth`, `permission:hris.view_logs` | Log sync |

Selain sinkronisasi manual (push), tersedia **sinkronisasi terjadwal (auto-sync pull)** via perintah `hris:auto-sync` yang dievaluasi scheduler setiap menit. Pengaturannya di `system_settings`:

| Key | Nilai | Fungsi |
|-----|-------|--------|
| `hris_auto_sync` | `true` / `false` | Sakelar aktif (default nonaktif) |
| `hris_schedule` | `HH:MM` | Jam eksekusi harian |
| `hris_timezone` | zona waktu | Zona jadwal (default `Asia/Jakarta`) |
| `hris_api_url` | URL | Endpoint feed HRIS (wajib bila aktif) |
| `hris_api_key` | teks | Dikirim sebagai `Authorization: Bearer` |

Feed ditarik lalu disinkronkan lewat pipeline `HrisSyncService` yang sama dengan sinkronisasi manual (`trigger_type=scheduled` di `hris_sync_logs`). Feed kosong/gagal dianggap batal — dicatat sebagai log `failed` dan **tidak** menjalankan rekonsiliasi.

### 6.4 Certification
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/certificates/verify/{verificationId}` | — | Verifikasi publik |
| `GET` | `/certificates` | `auth`, `scope:personal`, `permission:certificate.view_own` | Lihat sertifikat |
| `POST` | `/certificates` | `auth`, `permission:certificate.manage` | Terbitkan sertifikat |
| `GET` | `/certificates/{id}/download` | `auth`, `scope:personal` | Unduh sertifikat |
| `GET` | `/certificates/{id}/file` | `signed` | Signed URL file |
| `POST` | `/certificates/{id}/revoke` | `auth`, `permission:certificate.manage` | Cabut sertifikat |

### 6.5 Audit & Reports
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/audit-logs` | `auth`, `permission:system.audit_logs` | Audit trail |
| `GET` | `/reports/{report}/export` | `auth`, `scope:personal`, `permission:reports.export` | Ekspor CSV/XLSX |

### 6.6 Notifications
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/notifications` | `auth` | Daftar notifikasi |
| `POST` | `/notifications/{id}/read` | `auth` | Tandai dibaca |

### 6.7 SOP Management
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/sops` | `auth`, `permission:sop.view` | Daftar SOP |
| `GET` | `/sop-categories` | `auth`, `permission:sop.view` | Daftar kategori SOP (kode, nama, risiko, jumlah SOP) |
| `POST` | `/sops` | `auth`, `permission:sop.manage` | Buat SOP |
| `GET` | `/sops/{id}` | `auth`, `permission:sop.view` | Detail SOP |
| `PATCH` | `/sops/{id}` | `auth`, `permission:sop.manage` | Edit SOP |
| `POST` | `/sops/{id}/archive` | `auth`, `permission:sop.manage` | Arsipkan |
| `GET` | `/sops/{id}/compliance` | `auth`, `permission:sop.manage` | Laporan compliance |
| `POST` | `/sops/{id}/versions` | `auth`, `permission:sop.manage` | Versi baru |
| `POST` | `/sops/{id}/versions/{versionId}/submit` | `auth`, `permission:sop.manage` | Ajukan review |
| `POST` | `/sops/{id}/versions/{versionId}/approve` | `auth`, `permission:sop.manage` | Setujui |
| `POST` | `/sops/{id}/versions/{versionId}/publish` | `auth`, `permission:sop.manage` | Terbitkan |
| `GET` | `/sops/{id}/versions/{versionId}/download` | `auth`, `permission:sop.view` | Unduh versi |
| `GET` | `/sops/{id}/versions/{versionId}/file` | `signed` | Signed URL file versi |

### 6.8 SOP Acknowledgement
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/sop-assignments/my` | `auth`, `permission:sop.view` | Assignment saya |
| `POST` | `/sop-versions/{versionId}/acknowledge` | `auth`, `permission:sop.acknowledge` | Akui SOP |

### 6.9 Assessment
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/assessments` | `auth` | Daftar assessment |
| `POST` | `/assessments` | `auth`, `permission:assessment.manage` | Buat assessment |
| `GET` | `/assessments/{id}` | `auth` | Detail assessment |
| `POST` | `/assessments/{id}/start` | `auth`, `scope:personal` | Mulai attempt |
| `GET` | `/assessments/{id}/attempts` | `auth`, `scope:personal` | History attempt |
| `POST` | `/assessment-attempts/{attemptId}/submit` | `auth`, `scope:personal` | Submit jawaban |

### 6.10 System: Users, Roles & Permissions
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/users` | `auth`, `permission:system.users` | Daftar akun + peran (paginated) |
| `POST` | `/users` | `auth`, `permission:system.users` | Buat akun + tentukan peran |
| `PATCH` | `/users/{id}` | `auth`, `permission:system.users` | Ubah akun (email, password, bahasa, status, peran) |
| `POST` | `/users/{id}/toggle-status` | `auth`, `permission:system.users` | Aktifkan / nonaktifkan akun |
| `GET` | `/roles` | `auth`, `permission:system.roles_permissions` | Daftar peran + permission |
| `POST` | `/roles` | `auth`, `permission:system.roles_permissions` | Buat peran (slug `code` otomatis) |
| `GET` | `/permissions` | `auth`, `permission:system.roles_permissions` | Daftar seluruh permission |

### 6.11 System Settings
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/system-settings` | `auth`, `permission:system.settings` | Daftar pengaturan sistem |
| `PUT` | `/system-settings/{key}` | `auth`, `permission:system.settings` | Ubah / buat satu pengaturan |

### 6.12 HRIS Field Mapping
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/hris/field-mappings` | `auth`, `permission:hris.view_logs` | Daftar pemetaan field |
| `POST` | `/hris/field-mappings` | `auth`, `permission:hris.sync` | Tambah pemetaan |
| `PATCH` | `/hris/field-mappings/{id}` | `auth`, `permission:hris.sync` | Ubah pemetaan |
| `DELETE` | `/hris/field-mappings/{id}` | `auth`, `permission:hris.sync` | Hapus pemetaan |

### 6.13 Certificate Templates
| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `GET` | `/certificate-templates` | `auth`, `permission:certificate.manage` | Daftar template sertifikat |
| `POST` | `/certificate-templates` | `auth`, `permission:certificate.manage` | Buat template |
| `PATCH` | `/certificate-templates/{id}` | `auth`, `permission:certificate.manage` | Ubah template |
| `DELETE` | `/certificate-templates/{id}` | `auth`, `permission:certificate.manage` | Hapus template (409 bila sudah dipakai) |

---

## 7. 📨 Response Envelope (Standard)

### Sukses
```json
{
  "data": { ... },
  "meta": {
    "total": 100,
    "per_page": 15,
    "current_page": 1,
    "last_page": 7,
    "timestamp": "2026-12-08T10:00:00+07:00"
  }
}
```

### Error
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

## 8. 🌍 Localization (Bahasa)

File bahasa ada di `Backend/lang/`:
- `lang/id/api.php` — Bahasa Indonesia
- `lang/en/api.php` — Bahasa Inggris
- `lang/id/validation.php` — Validasi Bahasa Indonesia

Middleware `SetLocale` mengatur locale berdasarkan request.

---

## 9. 🧪 Testing

```bash
cd "C:/Users/Sechio/Documents/LMS/LMS-Projek/Backend"
C:/xampp/php/php.exe artisan test
```

Hasil terakhir: **28 tests, 163 assertions, semua passed (100%).**

Test yang ada:
- `tests/Feature/AssessmentTest.php` — Assessment flow (start & submit)
- `tests/Feature/BackendIntegrityTest.php` — DB koneksi, tabel inti, `/users/me`, `/sops`
- `tests/Feature/CompetencyTest.php` — CRUD kompetensi, level, & gap analysis
- `tests/Feature/CourseApiTest.php` — Course, lesson, & materi
- `tests/Feature/DashboardEndpointsTest.php` — Dashboard per role, history, assessment-results, SOP compliance, CRUD course/assessment
- `tests/Feature/SystemManagementTest.php` — Users/roles, HRIS mapping, departemen & jabatan
- `tests/Feature/ExampleTest.php` — Contoh test Laravel
- `tests/Unit/ExampleTest.php` — Contoh unit test

---

## 10. 🚀 Menjalankan Backend (Development LAN)

### Prasyarat
- PHP 8.5 terpasang di `C:/xampp/php/php.exe`
- PostgreSQL 16.16 portable aktif di port `5433`
- Database `lms` sudah dibuat
- Composer dependencies sudah di-install (`vendor/` ada)

### Langkah
1. Pastikan `.env` sudah dikonfigurasi (template default `sqlite`; untuk PostgreSQL portable sesuaikan `DB_CONNECTION=pgsql`, port `5433`, DB `lms`)
2. Jalankan migrasi & seeder (jika belum):
   ```bash
   C:/xampp/php/php.exe artisan migrate --force
   C:/xampp/php/php.exe artisan db:seed --force
   ```
3. Jalankan development server di LAN:
   ```bash
   C:/xampp/php/php.exe artisan serve --host=0.0.0.0 --port=8000
   ```
4. Buka port 8000 di Windows Firewall (PowerShell Admin):
   ```powershell
   netsh advfirewall firewall add rule name="LMS Backend API" dir=in action=allow protocol=TCP localport=8000
   ```
5. Jalankan **worker queue** & **scheduler** (diperlukan agar `POST /hris/sync` diproses dan auto-sync HRIS + `certificates:expire` berjalan):
   ```bash
   C:/xampp/php/php.exe artisan queue:work --sleep=3
   C:/xampp/php/php.exe artisan schedule:work
   ```
   Cara mudah: jalankan sekali `Backend/start-workers.bat` (kedua proses terbuka diminimalkan). Agar otomatis setiap login Windows, salin/tautkan bat tersebut ke folder Startup (`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`) — sudah terpasang di mesin ini sebagai `lms-workers.bat`.

> Tanpa worker queue, `POST /hris/sync` tetap membalas `202 queued` tetapi job tidak diproses dan `hris_sync_logs` tidak bertambah.

### Akses dari Teman Frontend
```
http://192.168.102.34:8000/api/v1
```
(Ganti IP sesuai IP LAN laptop kamu saat ini)

---

## 11. 🔒 Keamanan

- **CORS:** Origin yang diizinkan `http://localhost:3000` & `http://127.0.0.1:3000` dengan `supports_credentials: true` (`config/cors.php`); lewat Next.js request memakai proxy same-origin sehingga CORS tidak terjadi
- **Password:** Hash bcrypt (12 rounds)
- **Signed URL:** File sertifikat & SOP menggunakan signed URL (expired)
- **Audit Log:** Semua aksi sensitif dicatat di `audit_logs`
- **Scope Enforcement:** Authorization dijalankan di server, tidak bergantung frontend
- **Secrets:** Disimpan di `.env` (tidak di-commit ke Git)

---

## 12. 📦 Deployment (Produksi — Opsi 2)

Jika ingin online 24 jam (Alwaysdata / VPS):

1. ZIP folder `Backend` (kecuali `vendor/`, `node_modules/`, `.env`, `storage/`)
2. Upload via SFTP/SSH ke server
3. Jalankan `composer install --no-dev --optimize-autoloader`
4. Buat `.env` di server (koneksi DB PostgreSQL production)
5. Jalankan `php artisan migrate --force` dan `php artisan db:seed --force`
6. Setup Nginx + PHP-FPM (atau gunakan `artisan serve` untuk staging)

---

## 13. 🔄 Status Modul Lengkap

Seluruh modul PRD v1.0 sudah memiliki **tabel, model, controller, dan endpoint API** di `routes/api.php`:

| Modul | Tabel & Model | Status |
|-------|--------------|--------|
| Course & Content | `courses`, `lessons`, `learning_materials`, `course_progress`, `lesson_progress` | Controller & API aktif |
| Learning Path | `learning_paths`, `learning_path_items`, `learning_assignments` | Controller & API aktif |
| Practical Evaluation | `practical_evaluations`, `evaluation_rubrics` | Controller & API aktif |
| Competency | `competencies`, `competency_levels`, `position_competencies`, `employee_competencies` | Controller & API aktif |
| System & Dashboard | `users`, `roles`, `permissions`, `system_settings`, `audit_logs` | Controller & API aktif |

---

## 14. 📂 File Penting

| File | Deskripsi |
|------|-----------|
| `routes/api.php` | Definisi semua endpoint API |
| `config/database.php` | Konfigurasi database (PostgreSQL/SQLite via `DB_CONNECTION`) |
| `config/cors.php` | Konfigurasi CORS |
| `.env.example` | Template variabel environment |
| `BackendIntegrityTest.php` | Test integritas backend |
| `API_DOCUMENTATION.md` | Ringkasan endpoint untuk frontend |

---

## 15. ✅ Definition of Done (Backend)

- [x] 45 tabel migrasi & seeder 100%
- [x] Auth & Sanctum berfungsi
- [x] RBAC + Data Scope server-side
- [x] HRIS Sync Controller & Service
- [x] SOP Workflow (draft → submit → approve → publish → archive)
- [x] Assessment Engine (start, attempt, submit, auto-score)
- [x] Certification (terbitkan, verifikasi, cabut, signed URL)
- [x] Audit Trail
- [x] Reporting (CSV/XLSX export)
- [x] Localization (ID/EN)
- [x] Test suite 100% passed
- [x] Dokumentasi lengkap (file ini + API_DOCUMENTATION.md)
- [x] Branch `backend-dev` di-push ke GitHub

---

*Dokumen ini adalah referensi teknis untuk backend Corporate LMS. Untuk integrasi frontend, lihat `API_DOCUMENTATION.md`.*
