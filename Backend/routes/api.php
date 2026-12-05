<?php

use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Authentication
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth');
    Route::get('/users/me', [AuthController::class, 'me'])->middleware('auth');

    // Organization & Employees
    Route::get('/employees', [\App\Http\Controllers\Organization\EmployeeController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/departments', [\App\Http\Controllers\Organization\DepartmentController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/positions', [\App\Http\Controllers\Organization\PositionController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);

    // HRIS Integration
    Route::post('/hris/sync', [\App\Http\Controllers\Hris\HrisSyncController::class, 'sync'])
        ->middleware(['auth', 'permission:hris.sync']);
    Route::get('/hris/sync-logs', [\App\Http\Controllers\Hris\HrisSyncController::class, 'logs'])
        ->middleware(['auth', 'permission:hris.view_logs']);

    // Certification
    Route::get('/certificates/verify/{verificationId}', [\App\Http\Controllers\Certification\CertificateController::class, 'verify']);
    Route::get('/certificates', [\App\Http\Controllers\Certification\CertificateController::class, 'index'])
        ->middleware(['auth', 'scope:personal', 'permission:certificate.view_own']);
    Route::post('/certificates', [\App\Http\Controllers\Certification\CertificateController::class, 'store'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::get('/certificates/{id}/download', [\App\Http\Controllers\Certification\CertificateController::class, 'download'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/certificates/{id}/file', [\App\Http\Controllers\Certification\CertificateController::class, 'file'])
        ->name('certificates.file')
        ->middleware(['signed']);
    Route::post('/certificates/{id}/revoke', [\App\Http\Controllers\Certification\CertificateController::class, 'revoke'])
        ->middleware(['auth', 'permission:certificate.manage']);

    // Audit & Reporting
    Route::get('/audit-logs', [\App\Http\Controllers\Audit\AuditLogController::class, 'index'])
        ->middleware(['auth', 'permission:system.audit_logs']);
    Route::get('/reports/{report}/export', [\App\Http\Controllers\Reports\ReportController::class, 'export'])
        ->middleware(['auth', 'scope:personal', 'permission:reports.export']);

    // Notifications (bilingual)
    Route::get('/notifications', [\App\Http\Controllers\NotificationController::class, 'index'])
        ->middleware(['auth']);
    Route::post('/notifications/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markRead'])
        ->middleware(['auth']);

    // SOP Management
    Route::get('/sops', [\App\Http\Controllers\Sop\SopController::class, 'index'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::post('/sops', [\App\Http\Controllers\Sop\SopController::class, 'store'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}', [\App\Http\Controllers\Sop\SopController::class, 'show'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::patch('/sops/{id}', [\App\Http\Controllers\Sop\SopController::class, 'update'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/archive', [\App\Http\Controllers\Sop\SopController::class, 'archive'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}/compliance', [\App\Http\Controllers\Sop\SopController::class, 'compliance'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions', [\App\Http\Controllers\Sop\SopController::class, 'storeVersion'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/submit', [\App\Http\Controllers\Sop\SopController::class, 'submit'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/approve', [\App\Http\Controllers\Sop\SopController::class, 'approve'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/publish', [\App\Http\Controllers\Sop\SopController::class, 'publish'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}/versions/{versionId}/download', [\App\Http\Controllers\Sop\SopController::class, 'download'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::get('/sops/{id}/versions/{versionId}/file', [\App\Http\Controllers\Sop\SopController::class, 'file'])
        ->name('sops.file')
        ->middleware(['signed']);

    // SOP Acknowledgement
    Route::get('/sop-assignments/my', [\App\Http\Controllers\Sop\SopAcknowledgementController::class, 'myAssignments'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::post('/sop-versions/{versionId}/acknowledge', [\App\Http\Controllers\Sop\SopAcknowledgementController::class, 'acknowledge'])
        ->middleware(['auth', 'permission:sop.acknowledge']);

    // Assessment Management
    Route::get('/assessments', [\App\Http\Controllers\Assessment\AssessmentController::class, 'index'])
        ->middleware(['auth']);
    Route::post('/assessments', [\App\Http\Controllers\Assessment\AssessmentController::class, 'store'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::get('/assessments/{id}', [\App\Http\Controllers\Assessment\AssessmentController::class, 'show'])
        ->middleware(['auth']);
    Route::post('/assessments/{id}/start', [\App\Http\Controllers\Assessment\AssessmentController::class, 'start'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/assessments/{id}/attempts', [\App\Http\Controllers\Assessment\AssessmentController::class, 'attempts'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/assessment-attempts/{attemptId}/submit', [\App\Http\Controllers\Assessment\AssessmentController::class, 'submit'])
        ->middleware(['auth', 'scope:personal']);
});
