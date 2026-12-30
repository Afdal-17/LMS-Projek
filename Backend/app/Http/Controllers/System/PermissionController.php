<?php

namespace App\Http\Controllers\System;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    /**
     * GET /api/v1/permissions — daftar seluruh permission untuk panel RBAC.
     */
    public function index(Request $request)
    {
        $permissions = Permission::orderBy('module')->orderBy('code')->get();

        return response()->json([
            'data' => $permissions,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
            ],
        ]);
    }
}
