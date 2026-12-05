<?php

namespace App\Services\Certification;

/**
 * Generator PDF sertifikat minimal tanpa dependensi eksternal.
 * Menghasilkan satu halaman A4 landscape berisi teks (Helvetica).
 */
class CertificatePdfGenerator
{
    /**
     * @param  array<int, string>  $lines  Baris teks; indeks 0 = judul, 1 = nama penerima.
     */
    public function render(array $lines): string
    {
        $content = "BT\n";
        $y = 430.0;

        foreach (array_values($lines) as $index => $line) {
            $size = match ($index) {
                0 => 30,
                1 => 22,
                default => 12,
            };
            $font = $index <= 1 ? 'F1' : 'F2';
            $text = $this->escape($this->toAscii($line));
            $width = strlen($text) * $size * 0.5;
            $x = max(40, 421 - ($width / 2));

            $content .= sprintf("/%s %d Tf 1 0 0 1 %.2F %.2F Tm (%s) Tj\n", $font, $size, $x, $y, $text);
            $y -= $index === 1 ? 70 : 28;
        }

        $content .= "ET\n";

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] '
                .'/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            6 => '<< /Length '.strlen($content)." >>\nstream\n".$content.'endstream',
        ];

        $pdf = "%PDF-1.4\n";
        $offsets = [];

        foreach ($objects as $number => $body) {
            $offsets[$number] = strlen($pdf);
            $pdf .= $number." 0 obj\n".$body."\nendobj\n";
        }

        $xrefPosition = strlen($pdf);
        $pdf .= "xref\n0 ".(count($objects) + 1)."\n";
        $pdf .= "0000000000 65535 f \n";

        foreach ($offsets as $offset) {
            $pdf .= sprintf("%010d 00000 n \n", $offset);
        }

        $pdf .= 'trailer << /Size '.(count($objects) + 1).' /Root 1 0 R >>'."\n";
        $pdf .= "startxref\n".$xrefPosition."\n%%EOF";

        return $pdf;
    }

    private function escape(string $text): string
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $text);
    }

    private function toAscii(string $text): string
    {
        return (string) iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    }
}
