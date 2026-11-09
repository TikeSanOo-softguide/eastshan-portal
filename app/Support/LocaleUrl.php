<?php

namespace App\Support;

class LocaleUrl
{
    /**
     * Public URLs are locale-agnostic; language lives in session/cookie.
     */
    public static function path(string $path = '/', ?string $locale = null): string
    {
        $path = '/'.ltrim($path, '/');

        if ($path !== '/') {
            $path = rtrim($path, '/') ?: '/';
        }

        return $path;
    }

    public static function url(string $path = '/', ?string $locale = null): string
    {
        return url(self::path($path, $locale));
    }
}
