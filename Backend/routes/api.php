<?php

use App\Http\Controllers\Assessment\AssessmentController;
use App\Http\Controllers\Assessment\AssessmentResultController;
use App\Http\Controllers\Assessment\QuestionController;
use App\Http\Controllers\Assessment\RemedialController;
use App\Http\Controllers\Audit\AuditLogController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\SsoController;
use App\Http\Controllers\Certification\CertificateController;
use App\Http\Controllers\Certification\CertificateTemplateController;
use App\Http\Controllers\Competency\CompetencyController;
use App\Http\Controllers\Competency\CompetencyGapController;
use App\Http\Controllers\Competency\CompetencyLevelController;
use App\Http\Controllers\Competency\EmployeeCompetencyController;
use App\Http\Controllers\Competency\PositionCompetencyController;
use App\Http\Controllers\Dashboard\DashboardController;
use App\Http\Controllers\Dashboard\HistoryController;
use App\Http\Controllers\Evaluation\EvaluationRubricController;
use App\Http\Controllers\Evaluation\PracticalEvaluationController;
use App\Http\Controllers\Hris\HrisFieldMappingController;
use App\Http\Controllers\Hris\HrisSyncController;
use App\Http\Controllers\Learning\CourseController;
use App\Http\Controllers\Learning\CourseProgressController;
use App\Http\Controllers\Learning\LearningAssignmentController;
use App\Http\Controllers\Learning\LearningMaterialController;
use App\Http\Controllers\Learning\LearningPathController;
use App\Http\Controllers\Learning\LearningPathItemController;
use App\Http\Controllers\Learning\LessonController;
use App\Http\Controllers\Learning\LessonProgressController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Organization\DepartmentController;
use App\Http\Controllers\Organization\EmployeeController;
use App\Http\Controllers\Organization\PositionController;
use App\Http\Controllers\Reports\ReportController;
use App\Http\Controllers\Sop\SopAcknowledgementController;
use App\Http\Controllers\Sop\SopComplianceController;
use App\Http\Controllers\Sop\SopController;
use App\Http\Controllers\System\PermissionController;
use App\Http\Controllers\System\RoleController;
use App\Http\Controllers\System\SystemSettingController;
use App\Http\Controllers\System\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // CSRF Cookie untuk SPA berbasis sesi/cookie (Bab 15)
    Route::get('/csrf-cookie', fn () => response()->noContent());

    // Authentication
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
    Route::post('/auth/logout', [AuthController::class, 'logout'])->middleware('auth');
    Route::get('/users/me', [AuthController::class, 'me'])->middleware('auth');

    // Company SSO (OIDC / OAuth2)
    Route::get('/auth/sso/status', [SsoController::class, 'status']);
    Route::get('/auth/sso/redirect', [SsoController::class, 'redirect']);
    Route::get('/auth/sso/callback', [SsoController::class, 'callback']);

    // Dashboard & riwayat (cakupan data menyesuaikan role)
    Route::get('/dashboard/stats', [DashboardController::class, 'stats'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/my/history', [HistoryController::class, 'my'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/sop-compliance', [SopComplianceController::class, 'index'])
        ->middleware(['auth', 'scope:team']);

    // Organization & Employees
    Route::get('/employees', [EmployeeController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/departments', [DepartmentController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/positions', [PositionController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);

    // HRIS Integration
    Route::post('/hris/sync', [HrisSyncController::class, 'sync'])
        ->middleware(['auth', 'permission:hris.sync']);
    Route::post('/hris/webhook', [HrisSyncController::class, 'webhook']);
    Route::get('/hris/sync-logs', [HrisSyncController::class, 'logs'])
        ->middleware(['auth', 'permission:hris.view_logs']);

    // Certification
    Route::get('/certificates/verify/{verificationId}', [CertificateController::class, 'verify']);
    Route::get('/certificates', [CertificateController::class, 'index'])
        ->middleware(['auth', 'scope:personal', 'permission:certificate.view_own']);
    Route::post('/certificates', [CertificateController::class, 'store'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::get('/certificates/{id}/download', [CertificateController::class, 'download'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/certificates/{id}/file', [CertificateController::class, 'file'])
        ->name('certificates.file')
        ->middleware(['signed']);
    Route::post('/certificates/{id}/revoke', [CertificateController::class, 'revoke'])
        ->middleware(['auth', 'permission:certificate.manage']);

    // Audit & Reporting
    Route::get('/audit-logs', [AuditLogController::class, 'index'])
        ->middleware(['auth', 'permission:system.audit_logs']);
    Route::get('/reports/{report}/export', [ReportController::class, 'export'])
        ->middleware(['auth', 'scope:personal', 'permission:reports.export']);

    // Notifications (bilingual)
    Route::get('/notifications', [NotificationController::class, 'index'])
        ->middleware(['auth']);
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markRead'])
        ->middleware(['auth']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead'])
        ->middleware(['auth']);

    // SOP Management
    Route::get('/sops', [SopController::class, 'index'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::get('/sop-categories', [SopController::class, 'categories'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::post('/sops', [SopController::class, 'store'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}', [SopController::class, 'show'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::patch('/sops/{id}', [SopController::class, 'update'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/archive', [SopController::class, 'archive'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}/compliance', [SopController::class, 'compliance'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions', [SopController::class, 'storeVersion'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/submit', [SopController::class, 'submit'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/approve', [SopController::class, 'approve'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::post('/sops/{id}/versions/{versionId}/publish', [SopController::class, 'publish'])
        ->middleware(['auth', 'permission:sop.manage']);
    Route::get('/sops/{id}/versions/{versionId}/download', [SopController::class, 'download'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::get('/sops/{id}/versions/{versionId}/file', [SopController::class, 'file'])
        ->name('sops.file')
        ->middleware(['signed']);

    // SOP Acknowledgement
    Route::get('/sop-assignments/my', [SopAcknowledgementController::class, 'myAssignments'])
        ->middleware(['auth', 'permission:sop.view']);
    Route::post('/sop-versions/{versionId}/acknowledge', [SopAcknowledgementController::class, 'acknowledge'])
        ->middleware(['auth', 'permission:sop.acknowledge']);

    // Assessment Management
    Route::get('/assessments', [AssessmentController::class, 'index'])
        ->middleware(['auth']);
    Route::post('/assessments', [AssessmentController::class, 'store'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::get('/assessments/{id}', [AssessmentController::class, 'show'])
        ->middleware(['auth']);
    Route::post('/assessments/{id}/start', [AssessmentController::class, 'start'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/assessments/{id}/attempts', [AssessmentController::class, 'attempts'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/assessment-attempts/{attemptId}/submit', [AssessmentController::class, 'submit'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/assessment-attempts/{attemptId}/grade', [AssessmentController::class, 'grade'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::patch('/assessments/{id}', [AssessmentController::class, 'update'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::delete('/assessments/{id}', [AssessmentController::class, 'destroy'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::get('/assessment-results', [AssessmentResultController::class, 'index'])
        ->middleware(['auth', 'scope:team']);

    // Question Bank
    Route::get('/questions', [QuestionController::class, 'index'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::post('/questions', [QuestionController::class, 'store'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::patch('/questions/{id}', [QuestionController::class, 'update'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::delete('/questions/{id}', [QuestionController::class, 'destroy'])
        ->middleware(['auth', 'permission:assessment.manage']);

    // Remedial
    Route::get('/remedials', [RemedialController::class, 'index'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::post('/remedials', [RemedialController::class, 'store'])
        ->middleware(['auth', 'permission:assessment.manage']);
    Route::patch('/remedials/{id}', [RemedialController::class, 'update'])
        ->middleware(['auth', 'permission:assessment.manage']);

    // =============================================================================
    // Course & Content Management (FR-CONT)
    // =============================================================================
    Route::get('/courses', [CourseController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/courses', [CourseController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/courses/{id}/publish', [CourseController::class, 'publish'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/courses/{id}/archive', [CourseController::class, 'archive'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/courses/{id}', [CourseController::class, 'show'])
        ->middleware(['auth', 'permission:course.view']);
    Route::patch('/courses/{id}', [CourseController::class, 'update'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::delete('/courses/{id}', [CourseController::class, 'destroy'])
        ->middleware(['auth', 'permission:course.manage']);

    Route::get('/courses/{course_id}/lessons', [LessonController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/courses/{course_id}/lessons', [LessonController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/lessons/{id}', [LessonController::class, 'show'])
        ->middleware(['auth', 'permission:course.view']);
    Route::patch('/lessons/{id}', [LessonController::class, 'update'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/lessons/{id}/publish', [LessonController::class, 'publish'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/lessons/{id}/archive', [LessonController::class, 'archive'])
        ->middleware(['auth', 'permission:course.manage']);

    Route::get('/lessons/{lesson_id}/materials', [LearningMaterialController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/lessons/{lesson_id}/materials', [LearningMaterialController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/materials/{id}', [LearningMaterialController::class, 'show'])
        ->middleware(['auth', 'permission:course.view']);
    Route::patch('/materials/{id}', [LearningMaterialController::class, 'update'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::delete('/materials/{id}', [LearningMaterialController::class, 'destroy'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/materials/{id}/file', [LearningMaterialController::class, 'file'])
        ->name('materials.file')
        ->middleware(['signed']);

    Route::get('/my/course-progress', [CourseProgressController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/my/course-progress/{course_id}', [CourseProgressController::class, 'show'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/my/course-progress', [CourseProgressController::class, 'store'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/my/course-progress/{course_id}', [CourseProgressController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);

    Route::get('/my/lesson-progress', [LessonProgressController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/my/lesson-progress', [LessonProgressController::class, 'store'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/my/lesson-progress/{lesson_id}', [LessonProgressController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);

    // =============================================================================
    // Learning Path & Assignment (FR-LP)
    // =============================================================================
    Route::get('/learning-paths', [LearningPathController::class, 'index'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::post('/learning-paths', [LearningPathController::class, 'store'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::get('/learning-paths/{id}', [LearningPathController::class, 'show'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::patch('/learning-paths/{id}', [LearningPathController::class, 'update'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::post('/learning-paths/{id}/activate', [LearningPathController::class, 'activate'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::post('/learning-paths/{id}/deactivate', [LearningPathController::class, 'deactivate'])
        ->middleware(['auth', 'permission:learning_path.manage']);

    Route::get('/learning-paths/{path_id}/items', [LearningPathItemController::class, 'index'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::post('/learning-paths/{path_id}/items', [LearningPathItemController::class, 'store'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::patch('/learning-paths/{path_id}/items/{item_id}', [LearningPathItemController::class, 'update'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::delete('/learning-paths/{path_id}/items/{item_id}', [LearningPathItemController::class, 'destroy'])
        ->middleware(['auth', 'permission:learning_path.manage']);

    Route::get('/learning-assignments', [LearningAssignmentController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/learning-assignments', [LearningAssignmentController::class, 'store'])
        ->middleware(['auth', 'permission:learning_assignment.manage']);
    Route::get('/learning-assignments/{id}', [LearningAssignmentController::class, 'show'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/learning-assignments/{id}', [LearningAssignmentController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);
    Route::delete('/learning-assignments/{id}', [LearningAssignmentController::class, 'destroy'])
        ->middleware(['auth', 'permission:learning_assignment.manage']);
    Route::post('/learning-assignments/{id}/mark-completed', [LearningAssignmentController::class, 'markCompleted'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/learning-assignments/{id}/remind', [LearningAssignmentController::class, 'remind'])
        ->middleware(['auth', 'scope:team']);

    // =============================================================================
    // Practical Evaluation (FR-PE)
    // =============================================================================
    Route::get('/practical-evaluations', [PracticalEvaluationController::class, 'index'])
        ->middleware(['auth', 'scope:personal', 'permission:practical_evaluation.view']);
    Route::post('/practical-evaluations', [PracticalEvaluationController::class, 'store'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::get('/practical-evaluations/{id}', [PracticalEvaluationController::class, 'show'])
        ->middleware(['auth', 'scope:personal', 'permission:practical_evaluation.view']);
    Route::patch('/practical-evaluations/{id}', [PracticalEvaluationController::class, 'update'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::delete('/practical-evaluations/{id}', [PracticalEvaluationController::class, 'destroy'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/submit', [PracticalEvaluationController::class, 'submit'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/publish', [PracticalEvaluationController::class, 'publish'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/schedule-re-evaluation', [PracticalEvaluationController::class, 'scheduleReEvaluation'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);

    Route::get('/evaluation-rubrics', [EvaluationRubricController::class, 'index'])
        ->middleware(['auth', 'permission:evaluation_rubric.view']);
    Route::post('/evaluation-rubrics', [EvaluationRubricController::class, 'store'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);
    Route::get('/evaluation-rubrics/{id}', [EvaluationRubricController::class, 'show'])
        ->middleware(['auth', 'permission:evaluation_rubric.view']);
    Route::patch('/evaluation-rubrics/{id}', [EvaluationRubricController::class, 'update'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);
    Route::delete('/evaluation-rubrics/{id}', [EvaluationRubricController::class, 'destroy'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);

    // =============================================================================
    // Competency & Gap Analysis (FR-COMP)
    // =============================================================================
    // Master kompetensi
    Route::get('/competencies', [CompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/competencies', [CompetencyController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::get('/competencies/{id}', [CompetencyController::class, 'show'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::patch('/competencies/{id}', [CompetencyController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/competencies/{id}', [CompetencyController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Level kompetensi (nested)
    Route::get('/competencies/{competency_id}/levels', [CompetencyLevelController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/competencies/{competency_id}/levels', [CompetencyLevelController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::patch('/competencies/{competency_id}/levels/{level_id}', [CompetencyLevelController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/competencies/{competency_id}/levels/{level_id}', [CompetencyLevelController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Syarat kompetensi per posisi
    Route::get('/positions/{position_id}/competencies', [PositionCompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/positions/{position_id}/competencies', [PositionCompetencyController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::patch('/positions/{position_id}/competencies/{id}', [PositionCompetencyController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/positions/{position_id}/competencies/{id}', [PositionCompetencyController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Capaian kompetensi karyawan + riwayat
    Route::get('/my/competencies', [EmployeeCompetencyController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/employees/{employee_id}/competencies', [EmployeeCompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::put('/employees/{employee_id}/competencies/{competency_id}', [EmployeeCompetencyController::class, 'upsert'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::get('/employees/{employee_id}/competencies/{competency_id}/history', [EmployeeCompetencyController::class, 'history'])
        ->middleware(['auth', 'permission:competency.view']);

    // Gap analysis
    Route::get('/my/competency-gap', [CompetencyGapController::class, 'employeeGap'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/employees/{employee_id}/competency-gap', [CompetencyGapController::class, 'employeeGap'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::get('/competency-gap/summary', [CompetencyGapController::class, 'summary'])
        ->middleware(['auth', 'scope:team', 'permission:competency.view']);

    // =============================================================================
    // System: Users, Roles, Permissions & Settings (panel Superadmin)
    // =============================================================================
    Route::get('/users', [UserController::class, 'index'])
        ->middleware(['auth', 'permission:system.users']);
    Route::post('/users', [UserController::class, 'store'])
        ->middleware(['auth', 'permission:system.users']);
    Route::patch('/users/{id}', [UserController::class, 'update'])
        ->middleware(['auth', 'permission:system.users']);
    Route::post('/users/{id}/toggle-status', [UserController::class, 'toggleStatus'])
        ->middleware(['auth', 'permission:system.users']);

    Route::get('/roles', [RoleController::class, 'index'])
        ->middleware(['auth', 'permission:system.roles_permissions']);
    Route::post('/roles', [RoleController::class, 'store'])
        ->middleware(['auth', 'permission:system.roles_permissions']);
    Route::patch('/roles/{id}', [RoleController::class, 'update'])
        ->middleware(['auth', 'permission:system.roles_permissions']);
    Route::get('/permissions', [PermissionController::class, 'index'])
        ->middleware(['auth', 'permission:system.roles_permissions']);

    Route::get('/system-settings', [SystemSettingController::class, 'index'])
        ->middleware(['auth', 'permission:system.settings']);
    Route::put('/system-settings/{key}', [SystemSettingController::class, 'update'])
        ->middleware(['auth', 'permission:system.settings']);

    // HRIS field mapping
    Route::get('/hris/field-mappings', [HrisFieldMappingController::class, 'index'])
        ->middleware(['auth', 'permission:hris.view_logs']);
    Route::post('/hris/field-mappings', [HrisFieldMappingController::class, 'store'])
        ->middleware(['auth', 'permission:hris.sync']);
    Route::patch('/hris/field-mappings/{id}', [HrisFieldMappingController::class, 'update'])
        ->middleware(['auth', 'permission:hris.sync']);
    Route::delete('/hris/field-mappings/{id}', [HrisFieldMappingController::class, 'destroy'])
        ->middleware(['auth', 'permission:hris.sync']);

    // Certificate templates
    Route::get('/certificate-templates', [CertificateTemplateController::class, 'index'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::post('/certificate-templates', [CertificateTemplateController::class, 'store'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::patch('/certificate-templates/{id}', [CertificateTemplateController::class, 'update'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::post('/certificate-templates/{id}/upload', [CertificateTemplateController::class, 'uploadDesign'])
        ->middleware(['auth', 'permission:certificate.manage']);
    Route::get('/certificate-templates/{id}/file', [CertificateTemplateController::class, 'file'])
        ->name('certificate-templates.file')
        ->middleware(['signed']);
    Route::delete('/certificate-templates/{id}', [CertificateTemplateController::class, 'destroy'])
        ->middleware(['auth', 'permission:certificate.manage']);

    // Organization management (departemen, jabatan, karyawan)
    Route::post('/departments', [DepartmentController::class, 'store'])
        ->middleware(['auth', 'permission:org.manage_departments']);
    Route::patch('/departments/{id}', [DepartmentController::class, 'update'])
        ->middleware(['auth', 'permission:org.manage_departments']);
    Route::delete('/departments/{id}', [DepartmentController::class, 'destroy'])
        ->middleware(['auth', 'permission:org.manage_departments']);

    Route::post('/positions', [PositionController::class, 'store'])
        ->middleware(['auth', 'permission:org.manage_positions']);
    Route::patch('/positions/{id}', [PositionController::class, 'update'])
        ->middleware(['auth', 'permission:org.manage_positions']);
    Route::delete('/positions/{id}', [PositionController::class, 'destroy'])
        ->middleware(['auth', 'permission:org.manage_positions']);

    Route::post('/employees', [EmployeeController::class, 'store'])
        ->middleware(['auth', 'permission:org.manage_employees']);
    Route::patch('/employees/{id}', [EmployeeController::class, 'update'])
        ->middleware(['auth', 'permission:org.manage_employees']);
    Route::put('/employees/{id}/manager', [EmployeeController::class, 'setManager'])
        ->middleware(['auth', 'permission:org.manage_employees']);
    Route::delete('/employees/{id}', [EmployeeController::class, 'destroy'])
        ->middleware(['auth', 'permission:org.manage_employees']);
});
