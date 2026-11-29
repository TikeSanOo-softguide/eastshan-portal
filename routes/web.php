<?php

use App\Http\Controllers\AboutController;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\FeedController;
use App\Http\Controllers\GalleryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\InfrastructureController;
use App\Http\Controllers\InstitutionController;
use App\Http\Controllers\LeadershipController;
use App\Http\Controllers\LiveBroadcastController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\SwitchLocaleController;
use App\Http\Middleware\EnsureAdminAccess;
use App\Http\Middleware\SetAdminLocale;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');

Route::get('/locale/{locale}', SwitchLocaleController::class)
    ->where('locale', 'en|my|zh')
    ->name('locale.switch');

Route::get('/{locale}/admin/{path?}', function (string $locale, ?string $path = null) {
    $suffix = $path ? '/'.$path : '';

    return redirect('/'.config('locales.admin_prefix').'/admin'.$suffix);
})->where(['locale' => 'en|my|zh', 'path' => '.*']);

Route::get('/', HomeController::class)->name('home');

if (app()->environment('local')) {
    Route::get('/style-guide', function () {
        return Inertia::render('Public/StyleGuide');
    })->name('style-guide');
}

Route::get('/institutions', [InstitutionController::class, 'index'])->name('institutions.index');
Route::get('/institutions/{slug}', [InstitutionController::class, 'show'])
    ->where('slug', '[A-Za-z0-9\-]+')
    ->name('institutions.show');

Route::get('/leadership', LeadershipController::class)->name('leadership.index');

Route::get('/about/{section}', [AboutController::class, 'show'])
    ->whereIn('section', ['history', 'socio-economy', 'religion', 'customs', 'heritage'])
    ->name('about.show');
Route::get('/heritage', [AboutController::class, 'show'])
    ->defaults('section', 'heritage')
    ->name('heritage.show');

Route::get('/infrastructure', InfrastructureController::class)->name('infrastructure.index');
Route::get('/infrastructure/{category}', InfrastructureController::class)
    ->whereIn('category', ['education', 'health', 'electricity', 'roads-bridges'])
    ->name('infrastructure.category');

Route::get('/news', [NewsController::class, 'index'])->name('news.index');
Route::get('/news/{id}', [NewsController::class, 'show'])
    ->whereNumber('id')
    ->name('news.show');
Route::get('/live-broadcast', LiveBroadcastController::class)->name('live-broadcast.index');
Route::get('/gallery/{collection}/{id}', [GalleryController::class, 'show'])
    ->whereIn('collection', ['events', 'visits'])
    ->whereNumber('id')
    ->name('gallery.show');
Route::get('/gallery/{collection?}', GalleryController::class)
    ->whereIn('collection', ['events', 'visits'])
    ->name('gallery.index');

Route::get('/articles', [ArticleController::class, 'index'])->name('articles.index');
Route::get('/articles/{category}', [ArticleController::class, 'index'])
    ->whereIn('category', ['knowledge', 'literary', 'news'])
    ->name('articles.category');
Route::get('/articles/{category}/{slug}', [ArticleController::class, 'show'])
    ->whereIn('category', ['knowledge', 'literary', 'news'])
    ->where('slug', '[A-Za-z0-9\-]+')
    ->name('articles.show');

Route::get('/search', SearchController::class)->name('search.index');
Route::get('/contact', [ContactController::class, 'create'])->name('contact.create');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');
Route::get('/feed.xml', FeedController::class)->name('feed.rss');

$stubPages = collect(config('public_pages'))
    ->except([
        'institutions',
        'leadership',
        'about/history',
        'about/socio-economy',
        'about/religion',
        'about/customs',
        'heritage',
        'infrastructure/education',
        'infrastructure/health',
        'infrastructure/electricity',
        'infrastructure/roads-bridges',
        'news',
        'live-broadcast',
        'gallery',
        'gallery/events',
        'gallery/visits',
        'articles/knowledge',
        'articles/literary',
        'articles/news',
        'search',
        'contact',
    ]);

foreach ($stubPages as $path => $titleKey) {
    Route::get('/'.$path, function () use ($titleKey) {
        return Inertia::render('Public/Section', [
            'titleKey' => $titleKey,
            'query' => request()->string('q')->toString(),
        ]);
    });
}

Route::get('/dashboard', function () {
    return redirect('/'.config('locales.admin_prefix').'/admin');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';

Route::middleware(['auth', 'verified', SetAdminLocale::class, EnsureAdminAccess::class])
    ->prefix(config('locales.admin_prefix').'/admin')
    ->name('admin.')
    ->group(base_path('routes/admin.php'));

Route::get('/admin/{path?}', function (?string $path = null) {
    $suffix = $path ? '/'.$path : '';

    return redirect('/'.config('locales.admin_prefix').'/admin'.$suffix);
})->where('path', '.*');

/*
| Legacy locale-prefixed URLs (/en/news, /zh, /my/contact) redirect to clean paths.
| Locale from the prefix is stored so language still applies after the redirect.
*/
Route::get('/{locale}/{path?}', function (string $locale, ?string $path = null) {
    abort_unless(in_array($locale, config('locales.supported', ['en', 'my', 'zh']), true), 404);

    request()->session()->put('locale', $locale);

    Cookie::queue(Cookie::make(
        config('locales.cookie'),
        $locale,
        60 * 24 * 365,
    ));

    $target = '/'.ltrim((string) $path, '/');
    if ($target === '/') {
        $target = '/';
    }

    $query = request()->getQueryString();

    return redirect($target.($query ? '?'.$query : ''), 301);
})->where(['locale' => 'en|my|zh', 'path' => '.*']);
