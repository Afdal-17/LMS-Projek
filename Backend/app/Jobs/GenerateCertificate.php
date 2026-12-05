<?php

namespace App\Jobs;

use App\Models\CertificateTemplate;
use App\Models\Course;
use App\Models\Employee;
use App\Models\LearningPath;
use App\Services\Certification\CertificateService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class GenerateCertificate implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [15, 60, 180];

    public function __construct(
        public string $employeeId,
        public string $templateId,
        public ?string $courseId = null,
        public ?string $learningPathId = null,
    ) {
    }

    public function handle(CertificateService $service): void
    {
        $employee = Employee::findOrFail($this->employeeId);
        $template = CertificateTemplate::findOrFail($this->templateId);

        $service->issue(
            $employee,
            $template,
            $this->courseId ? Course::find($this->courseId) : null,
            $this->learningPathId ? LearningPath::find($this->learningPathId) : null,
        );
    }
}
