<?php

return [
    'validation_error' => 'Data yang dikirim tidak valid.',
    'unauthenticated' => 'Sesi tidak valid atau belum login.',
    'forbidden' => 'Anda tidak memiliki akses ke resource ini.',
    'not_found' => 'Resource tidak ditemukan.',
    'rate_limited' => 'Terlalu banyak permintaan. Coba lagi nanti.',
    'server_error' => 'Terjadi kesalahan pada server.',
    'certificate' => [
        'not_found' => 'Sertifikat tidak ditemukan.',
        'revoked' => 'Sertifikat sudah dicabut.',
        'revoke_reason_required' => 'Alasan pencabutan wajib diisi.',
        'file_missing' => 'Berkas sertifikat belum tersedia.',
        'self_issue' => 'Tidak dapat menerbitkan sertifikat untuk diri sendiri.',
    ],
    'sop' => [
        'not_found' => 'SOP tidak ditemukan.',
        'version_not_found' => 'Versi SOP tidak ditemukan.',
        'invalid_transition' => 'Transisi status SOP tidak valid.',
        'invalid_decision' => 'Keputusan approval tidak valid.',
        'already_published' => 'Versi SOP sudah dipublikasikan.',
        'not_published' => 'SOP belum dipublikasikan.',
        'not_effective' => 'SOP belum memasuki tanggal berlaku.',
        'already_acknowledged' => 'Anda sudah mengonfirmasi versi SOP ini.',
        'already_archived' => 'SOP sudah diarsipkan.',
        'archived' => 'SOP sudah diarsipkan dan tidak dapat diubah.',
        'owner_required' => 'Pemilik SOP wajib diisi atau akun harus terhubung ke karyawan.',
        'target_required' => 'Target SOP tidak lengkap.',
        'target_invalid' => 'Target SOP tidak ditemukan.',
        'file_missing' => 'Berkas SOP belum tersedia.',
        'employee_not_linked' => 'Akun belum terhubung dengan data karyawan.',
    ],
    'assessment' => [
        'max_attempts_reached' => 'Maksimum percobaan ujian telah tercapai.',
        'already_submitted' => 'Percobaan ujian ini sudah disubmit sebelumnya.',
        'not_found' => 'Assessment tidak ditemukan.',
        'in_use' => 'Assessment sudah memiliki riwayat pengerjaan dan tidak dapat dihapus.',
    ],
    'course' => [
        'not_found' => 'Kursus tidak ditemukan.',
        'in_use' => 'Kursus masih memiliki data terkait dan tidak dapat dihapus.',
    ],
    'competency' => [
        'not_found' => 'Kompetensi tidak ditemukan.',
        'no_position' => 'Karyawan belum memiliki posisi, sehingga gap analysis tidak dapat dihitung.',
    ],
    'competency_level' => [
        'not_found' => 'Level kompetensi tidak ditemukan.',
    ],
    'position' => [
        'not_found' => 'Posisi tidak ditemukan.',
        'in_use' => 'Jabatan masih digunakan oleh karyawan.',
    ],
    'position_competency' => [
        'not_found' => 'Syarat kompetensi posisi tidak ditemukan.',
        'exists' => 'Kompetensi ini sudah dipersyaratkan untuk posisi tersebut.',
    ],
    'employee' => [
        'not_found' => 'Karyawan tidak ditemukan.',
        'in_use' => 'Karyawan masih terkait dengan SOP, penilaian, atau pengakuan.',
    ],
    'department' => [
        'not_found' => 'Departemen tidak ditemukan.',
        'in_use' => 'Departemen masih memiliki karyawan atau jabatan.',
    ],
    'role' => [
        'exists' => 'Kode peran sudah digunakan.',
    ],
    'certificate_template' => [
        'in_use' => 'Template masih dipakai oleh sertifikat yang sudah diterbitkan.',
    ],
];
