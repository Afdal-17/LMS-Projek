<?php

namespace App\Services\Certification;

/**
 * Generator PDF sertifikat minimal tanpa dependensi eksternal.
 * Menghasilkan satu halaman A4 landscape berisi teks (Helvetica),
 * dengan dukungan opsional latar belakang desain perusahaan (PNG/JPG/WebP).
 */
class CertificatePdfGenerator
{
    /**
     * @param  array<int, string>  $lines  Baris teks; indeks 0 = judul, 1 = nama penerima.
     */
    public function render(array $lines, ?string $backgroundImagePath = null): string
    {
        $imageData = $this->loadImageAsJpeg($backgroundImagePath);
        $hasImage = $imageData !== null;

        $content = '';
        if ($hasImage) {
            // Gambar latar penuh halaman A4 landscape (842 x 595 pt)
            $content .= "q\n842 0 0 595 0 0 cm\n/Im1 Do\nQ\n";
        }

        $content .= "BT\n";
        $y = $hasImage ? 380.0 : 430.0;

        foreach (array_values($lines) as $index => $line) {
            $size = match ($index) {
                0 => 28,
                1 => 24,
                default => 12,
            };
            $font = $index <= 1 ? 'F1' : 'F2';
            $text = $this->escape($this->toAscii($line));
            $width = strlen($text) * $size * 0.5;
            $x = max(40, 421 - ($width / 2));

            $content .= sprintf("/%s %d Tf 1 0 0 1 %.2F %.2F Tm (%s) Tj\n", $font, $size, $x, $y, $text);
            $y -= $index === 1 ? 60 : 26;
        }

        $content .= "ET\n";

        $xObjectRef = $hasImage ? ' /XObject << /Im1 7 0 R >>' : '';

        $objects = [
            1 => '<< /Type /Catalog /Pages 2 0 R >>',
            2 => '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            3 => '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] '
                .' /Resources << /Font << /F1 4 0 R /F2 5 0 R >>'.$xObjectRef.' >> /Contents 6 0 R >>',
            4 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
            5 => '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            6 => '<< /Length '.strlen($content)." >>\nstream\n".$content.'endstream',
        ];

        if ($hasImage) {
            $imgBytes = $imageData['bytes'];
            $objects[7] = sprintf(
                "<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length %d >>\nstream\n%s\nendstream",
                $imageData['width'],
                $imageData['height'],
                strlen($imgBytes),
                $imgBytes
            );
        }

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

    /**
     * Muat gambar desain perusahaan (JPG/PNG/WebP) dan konversi ke JPEG RGB untuk PDF XObject.
     *
     * @return array{bytes: string, width: int, height: int}|null
     */
    private function loadImageAsJpeg(?string $path): ?array
    {
        if (! $path || ! is_file($path) || ! extension_loaded('gd')) {
            return null;
        }

        $info = @getimagesize($path);
        if (! $info || empty($info[0]) || empty($info[1])) {
            return null;
        }

        $mime = $info['mime'] ?? '';
        if ($mime === 'image/jpeg') {
            $bytes = @file_get_contents($path);
            if ($bytes !== false) {
                return [
                    'bytes' => $bytes,
                    'width' => (int) $info[0],
                    'height' => (int) $info[1],
                ];
            }
        }

        $src = match ($mime) {
            'image/png' => @imagecreatefrompng($path),
            'image/webp' => function_exists('imagecreatefromwebp') ? @imagecreatefromwebp($path) : false,
            'image/jpeg' => @imagecreatefromjpeg($path),
            default => false,
        };

        if (! $src) {
            return null;
        }

        $width = imagesx($src);
        $height = imagesy($src);
        $canvas = imagecreatetruecolor($width, $height);
        $white = imagecolorallocate($canvas, 255, 255, 255);
        imagefill($canvas, 0, 0, $white);
        imagecopy($canvas, $src, 0, 0, 0, 0, $width, $height);

        ob_start();
        imagejpeg($canvas, null, 92);
        $bytes = ob_get_clean();

        imagedestroy($src);
        imagedestroy($canvas);

        if (! is_string($bytes) || $bytes === '') {
            return null;
        }

        return [
            'bytes' => $bytes,
            'width' => $width,
            'height' => $height,
        ];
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
