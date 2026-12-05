<?php

namespace App\Http\Controllers\Reports;

use App\Http\Controllers\Controller;
use App\Services\Reports\ReportService;
use App\Services\Reports\XlsxWriter;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __construct(
        private ReportService $reports,
        private XlsxWriter $xlsx,
    ) {
    }

    /**
     * GET /api/v1/reports/{report}/export?format=csv|xlsx
     */
    public function export(Request $request, string $report)
    {
        $validated = $request->validate([
            'format' => ['nullable', 'in:csv,xlsx'],
        ]);

        $format = $validated['format'] ?? 'csv';
        $locale = $request->attributes->get('locale', 'id');
        $data = $this->reports->build($report, $request, $locale);
        $filename = $report.'-'.now()->format('Ymd-His').'.'.$format;

        if ($format === 'xlsx') {
            return response($this->xlsx->build($data['headers'], $data['rows']), 200, [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="'.$filename.'"',
            ]);
        }

        return $this->csv($filename, $data['headers'], $data['rows']);
    }

    private function csv(string $filename, array $headers, array $rows): StreamedResponse
    {
        return response()->streamDownload(function () use ($headers, $rows) {
            $handle = fopen('php://output', 'w');

            // BOM agar Excel membaca UTF-8 dengan benar
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, $headers);

            foreach ($rows as $row) {
                fputcsv($handle, $row);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
