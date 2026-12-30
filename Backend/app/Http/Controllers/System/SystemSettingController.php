<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use App\Services\Audit\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SystemSettingController extends Controller
{
    /**
     * GET /api/v1/system-settings — daftar pengaturan sistem.
     */
    public function index(Request $request)
    {
        $settings = SystemSetting::orderBy('key')->get();

        return response()->json([
            'data' => $settings,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }

    /**
     * PUT /api/v1/system-settings/{key} — ubah (atau buat) satu pengaturan.
     */
    public function update(Request $request, string $key)
    {
        $validated = $request->validate([
            'value' => ['present', 'nullable', 'string'],
            'description' => ['nullable', 'string'],
        ]);

        // 'key' bukan fillable, jadi diisi langsung (bukan mass-assign)
        // agar listener UUID di AppServiceProvider tidak menimpanya.
        $setting = SystemSetting::find($key);

        $old = $setting ? ['key' => $key, 'value' => $setting->value] : null;

        if (! $setting) {
            $setting = new SystemSetting;
            $setting->key = $key;
        }

        $setting->value = $validated['value'] ?? '';
        $setting->description = $validated['description'] ?? $setting->description;
        $setting->updated_by = Auth::id();
        $setting->save();

        app(AuditLogger::class)->record('system', 'setting_updated', 'system_setting', null, $old, [
            'key' => $key,
            'value' => $setting->value,
        ]);

        return response()->json([
            'data' => $setting,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
