<?php

return [
    'validation_error' => 'The submitted data is invalid.',
    'unauthenticated' => 'Your session is invalid or you are not logged in.',
    'forbidden' => 'You do not have access to this resource.',
    'not_found' => 'Resource not found.',
    'rate_limited' => 'Too many requests. Please try again later.',
    'server_error' => 'An error occurred on the server.',
    'certificate' => [
        'not_found' => 'Certificate not found.',
        'revoked' => 'Certificate has been revoked.',
        'revoke_reason_required' => 'Revocation reason is required.',
        'file_missing' => 'Certificate file is not available yet.',
        'self_issue' => 'Cannot issue a certificate to yourself.',
    ],
    'sop' => [
        'not_found' => 'SOP not found.',
        'version_not_found' => 'SOP version not found.',
        'invalid_transition' => 'Invalid SOP status transition.',
        'invalid_decision' => 'Invalid approval decision.',
        'already_published' => 'This SOP version is already published.',
        'not_published' => 'The SOP is not published yet.',
        'not_effective' => 'The SOP is not effective yet.',
        'already_acknowledged' => 'You have already acknowledged this SOP version.',
        'already_archived' => 'SOP is already archived.',
        'archived' => 'SOP is archived and cannot be modified.',
        'owner_required' => 'SOP owner is required or the account must be linked to an employee.',
        'target_required' => 'SOP target is incomplete.',
        'target_invalid' => 'SOP target not found.',
        'file_missing' => 'SOP file is not available.',
        'employee_not_linked' => 'Account is not linked to an employee record.',
    ],
    'assessment' => [
        'max_attempts_reached' => 'Maximum assessment attempts reached.',
        'already_submitted' => 'This assessment attempt has already been submitted.',
        'not_found' => 'Assessment not found.',
        'in_use' => 'Assessment already has attempt history and cannot be deleted.',
    ],
    'course' => [
        'not_found' => 'Course not found.',
        'in_use' => 'Course still has related data and cannot be deleted.',
    ],
    'competency' => [
        'not_found' => 'Competency not found.',
        'no_position' => 'Employee has no position, gap analysis cannot be computed.',
    ],
    'competency_level' => [
        'not_found' => 'Competency level not found.',
    ],
    'position' => [
        'not_found' => 'Position not found.',
        'in_use' => 'Position is still used by employees.',
    ],
    'position_competency' => [
        'not_found' => 'Position competency requirement not found.',
        'exists' => 'This competency is already required for the position.',
    ],
    'employee' => [
        'not_found' => 'Employee not found.',
        'in_use' => 'Employee is still linked to SOPs, evaluations, or acknowledgements.',
    ],
    'department' => [
        'not_found' => 'Department not found.',
        'in_use' => 'Department still has employees or positions.',
    ],
    'role' => [
        'exists' => 'This role code is already taken.',
    ],
    'certificate_template' => [
        'in_use' => 'Template is still used by issued certificates.',
    ],
];
