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

    // =============================================================================
    // Course & Content Management (FR-CONT)
    // =============================================================================
    Route::get('/courses', [\App\Http\Controllers\Learning\CourseController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/courses', [\App\Http\Controllers\Learning\CourseController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/courses/{id}/publish', [\App\Http\Controllers\Learning\CourseController::class, 'publish'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/courses/{id}/archive', [\App\Http\Controllers\Learning\CourseController::class, 'archive'])
        ->middleware(['auth', 'permission:course.manage']);

    Route::get('/courses/{course_id}/lessons', [\App\Http\Controllers\Learning\LessonController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/courses/{course_id}/lessons', [\App\Http\Controllers\Learning\LessonController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/lessons/{id}', [\App\Http\Controllers\Learning\LessonController::class, 'show'])
        ->middleware(['auth', 'permission:course.view']);
    Route::patch('/lessons/{id}', [\App\Http\Controllers\Learning\LessonController::class, 'update'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/lessons/{id}/publish', [\App\Http\Controllers\Learning\LessonController::class, 'publish'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::post('/lessons/{id}/archive', [\App\Http\Controllers\Learning\LessonController::class, 'archive'])
        ->middleware(['auth', 'permission:course.manage']);

    Route::get('/lessons/{lesson_id}/materials', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'index'])
        ->middleware(['auth', 'permission:course.view']);
    Route::post('/lessons/{lesson_id}/materials', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'store'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/materials/{id}', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'show'])
        ->middleware(['auth', 'permission:course.view']);
    Route::patch('/materials/{id}', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'update'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::delete('/materials/{id}', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'destroy'])
        ->middleware(['auth', 'permission:course.manage']);
    Route::get('/materials/{id}/file', [\App\Http\Controllers\Learning\LearningMaterialController::class, 'file'])
        ->name('materials.file')
        ->middleware(['auth', 'signed', 'permission:course.view']);

    Route::get('/my/course-progress', [\App\Http\Controllers\Learning\CourseProgressController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/my/course-progress/{course_id}', [\App\Http\Controllers\Learning\CourseProgressController::class, 'show'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/my/course-progress', [\App\Http\Controllers\Learning\CourseProgressController::class, 'store'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/my/course-progress/{course_id}', [\App\Http\Controllers\Learning\CourseProgressController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);

    Route::get('/my/lesson-progress', [\App\Http\Controllers\Learning\LessonProgressController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/my/lesson-progress', [\App\Http\Controllers\Learning\LessonProgressController::class, 'store'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/my/lesson-progress/{lesson_id}', [\App\Http\Controllers\Learning\LessonProgressController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);

    // =============================================================================
    // Learning Path & Assignment (FR-LP)
    // =============================================================================
    Route::get('/learning-paths', [\App\Http\Controllers\Learning\LearningPathController::class, 'index'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::post('/learning-paths', [\App\Http\Controllers\Learning\LearningPathController::class, 'store'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::get('/learning-paths/{id}', [\App\Http\Controllers\Learning\LearningPathController::class, 'show'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::patch('/learning-paths/{id}', [\App\Http\Controllers\Learning\LearningPathController::class, 'update'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::post('/learning-paths/{id}/activate', [\App\Http\Controllers\Learning\LearningPathController::class, 'activate'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::post('/learning-paths/{id}/deactivate', [\App\Http\Controllers\Learning\LearningPathController::class, 'deactivate'])
        ->middleware(['auth', 'permission:learning_path.manage']);

    Route::get('/learning-paths/{path_id}/items', [\App\Http\Controllers\Learning\LearningPathItemController::class, 'index'])
        ->middleware(['auth', 'permission:learning_path.view']);
    Route::post('/learning-paths/{path_id}/items', [\App\Http\Controllers\Learning\LearningPathItemController::class, 'store'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::patch('/learning-paths/{path_id}/items/{item_id}', [\App\Http\Controllers\Learning\LearningPathItemController::class, 'update'])
        ->middleware(['auth', 'permission:learning_path.manage']);
    Route::delete('/learning-paths/{path_id}/items/{item_id}', [\App\Http\Controllers\Learning\LearningPathItemController::class, 'destroy'])
        ->middleware(['auth', 'permission:learning_path.manage']);

    Route::get('/learning-assignments', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::post('/learning-assignments', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'store'])
        ->middleware(['auth', 'permission:learning_assignment.manage']);
    Route::get('/learning-assignments/{id}', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'show'])
        ->middleware(['auth', 'scope:personal']);
    Route::patch('/learning-assignments/{id}', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'update'])
        ->middleware(['auth', 'scope:personal']);
    Route::delete('/learning-assignments/{id}', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'destroy'])
        ->middleware(['auth', 'permission:learning_assignment.manage']);
    Route::post('/learning-assignments/{id}/mark-completed', [\App\Http\Controllers\Learning\LearningAssignmentController::class, 'markCompleted'])
        ->middleware(['auth', 'scope:personal']);

    // =============================================================================
    // Practical Evaluation (FR-PE)
    // =============================================================================
    Route::get('/practical-evaluations', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'index'])
        ->middleware(['auth', 'permission:practical_evaluation.view']);
    Route::post('/practical-evaluations', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'store'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::get('/practical-evaluations/{id}', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'show'])
        ->middleware(['auth', 'permission:practical_evaluation.view']);
    Route::patch('/practical-evaluations/{id}', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'update'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::delete('/practical-evaluations/{id}', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'destroy'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/submit', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'submit'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/publish', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'publish'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);
    Route::post('/practical-evaluations/{id}/schedule-re-evaluation', [\App\Http\Controllers\Evaluation\PracticalEvaluationController::class, 'scheduleReEvaluation'])
        ->middleware(['auth', 'permission:practical_evaluation.manage']);

    Route::get('/evaluation-rubrics', [\App\Http\Controllers\Evaluation\EvaluationRubricController::class, 'index'])
        ->middleware(['auth', 'permission:evaluation_rubric.view']);
    Route::post('/evaluation-rubrics', [\App\Http\Controllers\Evaluation\EvaluationRubricController::class, 'store'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);
    Route::get('/evaluation-rubrics/{id}', [\App\Http\Controllers\Evaluation\EvaluationRubricController::class, 'show'])
        ->middleware(['auth', 'permission:evaluation_rubric.view']);
    Route::patch('/evaluation-rubrics/{id}', [\App\Http\Controllers\Evaluation\EvaluationRubricController::class, 'update'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);
    Route::delete('/evaluation-rubrics/{id}', [\App\Http\Controllers\Evaluation\EvaluationRubricController::class, 'destroy'])
        ->middleware(['auth', 'permission:evaluation_rubric.manage']);

    // =============================================================================
    // Competency & Gap Analysis (FR-COMP)
    // =============================================================================
    // Master kompetensi
    Route::get('/competencies', [\App\Http\Controllers\Competency\CompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/competencies', [\App\Http\Controllers\Competency\CompetencyController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::get('/competencies/{id}', [\App\Http\Controllers\Competency\CompetencyController::class, 'show'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::patch('/competencies/{id}', [\App\Http\Controllers\Competency\CompetencyController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/competencies/{id}', [\App\Http\Controllers\Competency\CompetencyController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Level kompetensi (nested)
    Route::get('/competencies/{competency_id}/levels', [\App\Http\Controllers\Competency\CompetencyLevelController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/competencies/{competency_id}/levels', [\App\Http\Controllers\Competency\CompetencyLevelController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::patch('/competencies/{competency_id}/levels/{level_id}', [\App\Http\Controllers\Competency\CompetencyLevelController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/competencies/{competency_id}/levels/{level_id}', [\App\Http\Controllers\Competency\CompetencyLevelController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Syarat kompetensi per posisi
    Route::get('/positions/{position_id}/competencies', [\App\Http\Controllers\Competency\PositionCompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::post('/positions/{position_id}/competencies', [\App\Http\Controllers\Competency\PositionCompetencyController::class, 'store'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::patch('/positions/{position_id}/competencies/{id}', [\App\Http\Controllers\Competency\PositionCompetencyController::class, 'update'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::delete('/positions/{position_id}/competencies/{id}', [\App\Http\Controllers\Competency\PositionCompetencyController::class, 'destroy'])
        ->middleware(['auth', 'permission:competency.manage']);

    // Capaian kompetensi karyawan + riwayat
    Route::get('/my/competencies', [\App\Http\Controllers\Competency\EmployeeCompetencyController::class, 'index'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/employees/{employee_id}/competencies', [\App\Http\Controllers\Competency\EmployeeCompetencyController::class, 'index'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::put('/employees/{employee_id}/competencies/{competency_id}', [\App\Http\Controllers\Competency\EmployeeCompetencyController::class, 'upsert'])
        ->middleware(['auth', 'permission:competency.manage']);
    Route::get('/employees/{employee_id}/competencies/{competency_id}/history', [\App\Http\Controllers\Competency\EmployeeCompetencyController::class, 'history'])
        ->middleware(['auth', 'permission:competency.view']);

    // Gap analysis
    Route::get('/my/competency-gap', [\App\Http\Controllers\Competency\CompetencyGapController::class, 'employeeGap'])
        ->middleware(['auth', 'scope:personal']);
    Route::get('/employees/{employee_id}/competency-gap', [\App\Http\Controllers\Competency\CompetencyGapController::class, 'employeeGap'])
        ->middleware(['auth', 'permission:competency.view']);
    Route::get('/competency-gap/summary', [\App\Http\Controllers\Competency\CompetencyGapController::class, 'summary'])
        ->middleware(['auth', 'permission:competency.view']);
});
