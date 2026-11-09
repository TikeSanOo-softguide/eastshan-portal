{!! '<'.'?xml version="1.0" encoding="UTF-8"?>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
@foreach ($paths as $path)
    @php
        $loc = \App\Support\LocaleUrl::url($path === '' ? '/' : $path);
    @endphp
    <url>
        <loc>{{ $loc }}</loc>
        @foreach ($locales as $alternate)
            <xhtml:link rel="alternate" hreflang="{{ $alternate === 'zh' ? 'zh-Hans' : $alternate }}" href="{{ $loc }}" />
        @endforeach
        <xhtml:link rel="alternate" hreflang="x-default" href="{{ $loc }}" />
    </url>
@endforeach
</urlset>
