<?php

namespace App\Http\Controllers\Certification;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\Employee;
use App\Models\LearningPath;
use App\Services\Certification\CertificateService;
use App\Support\Localized;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;

class CertificateController extends Controller
{
    public function __construct(private CertificateService $service) {}

    /**
     * GET /api/v1/certificates — daftar sesuai data scope pengguna.
     */
    public function index(Request $request)
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $employeeId = $request->attributes->get('current_employee_id');
        $departmentIds = $request->attributes->get('authorized_department_ids', []);

        $query = Certificate::with(['employee:id,full_name,department_id,work_email', 'course', 'template:id,code,name'])
            ->orderByDesc('issued_at');

        if ($scope === 'personal') {
            $query->where('employee_id', $employeeId);
        } elseif ($scope === 'department') {
            $query->whereHas('employee', fn ($q) => $q->whereIn('department_id', $departmentIds));
        } elseif ($scope === 'team') {
            $query->whereHas('employee.managedBy', fn ($q) => $q->where('manager_id', $employeeId));
        }

        $certificates = $query->paginate(20);

        return response()->json([
            'data' => $certificates->items(),
            'meta' => [
                'timestamp' => now()->toISOString(),
                'locale' => $request->attributes->get('locale', 'id'),
                'current_page' => $certificates->currentPage(),
                'per_page' => $certificates->perPage(),
                'total' => $certificates->total(),
                'last_page' => $certificates->lastPage(),
            ],
        ]);
    }

    /**
     * POST /api/v1/certificates — penerbitan manual (admin).
     *
     * Penerbitan ke employee milik pengguna sendiri ditolak (separation of duties).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'template_id' => ['nullable', 'uuid', 'exists:certificate_templates,id'],
            'course_id' => ['nullable', 'uuid', 'exists:courses,id'],
            'learning_path_id' => ['nullable', 'uuid', 'exists:learning_paths,id'],
        ]);

        $currentEmployeeId = $request->user()?->employee?->id;
        if ($currentEmployeeId !== null && $validated['employee_id'] === $currentEmployeeId) {
            throw ValidationException::withMessages([
                'employee_id' => __('api.certificate.self_issue'),
            ]);
        }

        $template = isset($validated['template_id'])
            ? CertificateTemplate::findOrFail($validated['template_id'])
            : CertificateTemplate::where('is_active', true)->orderBy('code')->firstOrFail();

        $certificate = $this->service->issue(
            Employee::findOrFail($validated['employee_id']),
            $template,
            isset($validated['course_id']) ? Course::find($validated['course_id']) : null,
            isset($validated['learning_path_id']) ? LearningPath::find($validated['learning_path_id']) : null,
        );

        return response()->json([
            'data' => $certificate,
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ], 201);
    }

    /**
     * GET /api/v1/certificates/verify/{verificationId} — publik, tanpa data sensitif.
     */
    public function verify(Request $request, string $verificationId)
    {
        $certificate = Certificate::with('employee:id,full_name', 'course')
            ->where('verification_id', $verificationId)
            ->first();

        if (! $certificate) {
            return response()->json([
                'error' => [
                    'code' => 'CERTIFICATE_NOT_FOUND',
                    'message' => __('api.certificate.not_found'),
                    'details' => (object) [],
                ],
            ], 404);
        }

        $status = $certificate->status;
        if ($status === 'active' && $certificate->expires_at && $certificate->expires_at->isPast()) {
            $status = 'expired';
        }

        return response()->json([
            'data' => [
                'verification_id' => $certificate->verification_id,
                'holder_name' => $certificate->employee?->full_name,
                'course' => $certificate->course
                    ? Localized::fromTranslations($certificate->course, 'title')
                    : null,
                'issued_at' => $certificate->issued_at?->toISOString(),
                'expires_at' => $certificate->expires_at?->toISOString(),
                'status' => $status,
                'revoked_reason' => $status === 'revoked' ? $certificate->revoked_reason : null,
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * GET /api/v1/certificates/{id}/download — URL pre-signed berumur pendek.
     */
    public function download(Request $request, string $id)
    {
        $certificate = $this->findAccessible($request, $id);

        if (! $certificate->file_storage_key || ! Storage::disk('local')->exists($certificate->file_storage_key)) {
            abort(409, __('api.certificate.file_missing'));
        }

        $url = URL::temporarySignedRoute(
            'certificates.file',
            now()->addMinutes(5),
            ['id' => $certificate->id]
        );

        return response()->json([
            'data' => [
                'url' => $url,
                'expires_in_seconds' => 300,
                'verification_id' => $certificate->verification_id,
            ],
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    /**
     * GET /api/v1/certificates/{id}/file — hanya URL bertanda tangan.
     */
    public function file(Request $request, string $id)
    {
        abort_unless($request->hasValidSignature(), 403, __('api.forbidden'));

        $certificate = Certificate::findOrFail($id);

        if (! $certificate->file_storage_key || ! Storage::disk('local')->exists($certificate->file_storage_key)) {
            abort(404, __('api.certificate.file_missing'));
        }

        return Storage::disk('local')->download(
            $certificate->file_storage_key,
            $certificate->verification_id.'.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }

    /**
     * POST /api/v1/certificates/{id}/revoke
     */
    public function revoke(Request $request, string $id)
    {
        $validated = $request->validate([
            'revoked_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $certificate = Certificate::findOrFail($id);

        if ($certificate->status === 'revoked') {
            abort(409, __('api.certificate.revoked'));
        }

        $certificate = $this->service->revoke($certificate, $validated['revoked_reason']);

        return response()->json([
            'data' => $certificate,
            'meta' => ['timestamp' => now()->toISOString(), 'locale' => $request->attributes->get('locale', 'id')],
        ]);
    }

    private function findAccessible(Request $request, string $id): Certificate
    {
        $scope = $request->attributes->get('authorized_scope_type', 'personal');
        $employeeId = $request->attributes->get('current_employee_id');

        $query = Certificate::query();

        if ($scope === 'personal') {
            $query->where('employee_id', $employeeId);
        }

        return $query->findOrFail($id);
    }
}
