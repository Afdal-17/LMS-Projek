<?php

namespace App\Support;

use Illuminate\Support\Facades\App;

/**
 * Pemilihan nilai terlokalisasi dengan fallback ke bahasa default (id).
 *
 * - Kolom pasangan: title_id / title_en
 * - Relasi terjemahan: translations->firstWhere('language_code', $locale)
 */
class Localized
{
    public static function pick(object $model, string $field, ?string $locale = null): ?string
    {
        $locale = self::locale($locale);
        $fallback = config('app.fallback_locale', 'id');

        $candidates = [
            $field.'_'.$locale,
            $field.'_'.$fallback,
            $field.'_en',
            $field.'_id',
        ];

        foreach ($candidates as $attribute) {
            $value = data_get($model, $attribute);
            if (is_string($value) && trim($value) !== '') {
                return $value;
            }
        }

        return null;
    }

    /**
     * Ambil terjemahan dari relasi (course_translations / lesson_translations).
     */
    public static function fromTranslations(object $model, string $field, ?string $locale = null): ?string
    {
        $locale = self::locale($locale);
        $fallback = config('app.fallback_locale', 'id');

        $translations = $model->relationLoaded('translations')
            ? $model->translations
            : ($model->translations ?? collect());

        foreach ([$locale, $fallback, 'en'] as $code) {
            $translation = $translations->firstWhere('language_code', $code);
            if ($translation && is_string($translation->{$field}) && trim($translation->{$field}) !== '') {
                return $translation->{$field};
            }
        }

        return null;
    }

    public static function locale(?string $locale = null): string
    {
        $locale = $locale ?: App::getLocale();

        return in_array($locale, ['id', 'en'], true) ? $locale : 'id';
    }
}
