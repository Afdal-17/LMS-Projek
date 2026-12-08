# 📘 Corporate LMS — Backend API Documentation

**Project:** Corporate LMS (LMS-Projek)  
**Backend:** Laravel 13 + PostgreSQL 16.16 (portable, port `5433`)  
**Base Path:** `/api/v1`  
**Auth:** Laravel Sanctum (Bearer Token)  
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

Semua endpoint memerlukan token Sanctum kecuali yang disebutkan.

**Header request:**
```
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

### Auth Endpoints

| Method | Endpoint | Middleware | Deskripsi |
|--------|----------|------------|-----------|
| `POST` | `/auth/login` | — | Login dan dapatkan token Sanctum |
| `POST` | `/auth/logout` | `auth` | Logout / hapus token aktif |
| `GET` | `/users/me` | `auth` | Ambil data user yang sedang login |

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

### Login
```bash
curl -X POST http://192.168.102.34:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lms.com","password":"password"}'
```

### GET SOP (dengan token)
```bash
curl -X GET http://192.168.102.34:8000/api/v1/sops \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Accept: application/json"
```

### Start Assessment
```bash
curl -X POST http://192.168.102.34:8000/api/v1/assessments/1/start \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json"
```

---

## 🛡️ CORS

Aktif untuk semua origin (`*`) selama development.  
Path yang diizinkan: `api/*`, `sanctum/csrf-cookie`, `/api/v1/*`.

---

## 🧪 Testing

Backend sudah diuji dengan PHPUnit:

```bash
cd Backend
C:/tools/php85/php.exe artisan test
```

Hasil terakhir: **7 tests, 21 assertions, semua passed.**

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
├── config/database.php            # PostgreSQL port 5433
└── .env                           # Konfigurasi rahasia (tidak di-commit)
```

---

## 🚀 Menjalankan Server (Opsi 1 — LAN)

```bash
cd "C:/Users/Sechio/Documents/LMS/LMS-Projek/Backend"
C:/tools/php85/php.exe artisan serve --host=0.0.0.0 --port=8000
```

Akses dari laptop teman (jaringan WiFi sama):
```
http://192.168.102.34:8000/api/v1
```

> ⚠️ Pastikan PostgreSQL portable (port `5433`) tetap menyala dan laptop tidak masuk sleep.

---

*Dokumentasi ini akan diperbarui seiring pertambahan endpoint baru (Course, Learning Path, Practical Evaluation, Competency).*
