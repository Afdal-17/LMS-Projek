<?php

return [
    'required' => ':attribute wajib diisi.',
    'email' => ':attribute harus berupa alamat email yang valid.',
    'string' => ':attribute harus berupa teks.',
    'array' => ':attribute harus berupa array.',
    'boolean' => ':attribute harus bernilai benar atau salah.',
    'integer' => ':attribute harus berupa bilangan bulat.',
    'numeric' => ':attribute harus berupa angka.',
    'date' => ':attribute harus berupa tanggal yang valid.',
    'in' => ':attribute yang dipilih tidak valid.',
    'min' => [
        'string' => ':attribute minimal :min karakter.',
        'array' => ':attribute minimal berisi :min item.',
        'numeric' => ':attribute minimal :min.',
    ],
    'max' => [
        'string' => ':attribute maksimal :max karakter.',
        'numeric' => ':attribute maksimal :max.',
    ],
    'unique' => ':attribute sudah digunakan.',
    'confirmed' => 'Konfirmasi :attribute tidak cocok.',
    'attributes' => [
        'email' => 'email',
        'password' => 'kata sandi',
        'records' => 'data',
        'records.*.employee_id' => 'ID karyawan',
        'records.*.full_name' => 'nama lengkap',
        'records.*.work_email' => 'email kerja',
        'revoked_reason' => 'alasan pencabutan',
        'format' => 'format',
    ],
];
