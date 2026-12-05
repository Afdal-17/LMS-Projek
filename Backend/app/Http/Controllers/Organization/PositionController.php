<?php

namespace App\Http\Controllers\Organization;

use App\Http\Controllers\Controller;
use App\Models\Position;
use Illuminate\Http\Request;

class PositionController extends Controller
{
    public function index(Request $request)
    {
        $positions = Position::with('department')->orderBy('name')->get();

        return response()->json([
            'data' => $positions,
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->header('Accept-Language', 'id'),
            ],
        ]);
    }
}
