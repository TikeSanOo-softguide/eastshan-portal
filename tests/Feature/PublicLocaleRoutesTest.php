<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicLocaleRoutesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(DatabaseSeeder::class);
    }

    public function test_main_public_routes_render_in_each_locale(): void
    {
        $paths = [
            '/',
            '/news',
            '/live-broadcast',
            '/articles/knowledge',
            '/articles/literary',
            '/articles/news',
            '/institutions',
            '/leadership',
            '/about/history',
            '/infrastructure/education',
            '/search',
            '/contact',
        ];

        foreach (['my', 'en', 'zh'] as $locale) {
            foreach ($paths as $path) {
                $this->withSession(['locale' => $locale])
                    ->get($path)
                    ->assertOk();
            }
        }

        $this->get('/news/1')->assertOk();
        $this->get('/news/99')->assertNotFound();
        $this->get('/en/news')->assertRedirect('/news');
        $this->get('/my/news')->assertRedirect('/news');
        $this->get('/zh/news')->assertRedirect('/news');
    }

    public function test_unknown_path_renders_translated_not_found_page(): void
    {
        $this->get('/not-a-real-page')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Errors/Http')
                ->where('status', 404)
                ->where('locale', 'my'));
    }

    public function test_sitemap_lists_clean_urls(): void
    {
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('/news', false)
            ->assertDontSee('/en/news', false)
            ->assertDontSee('/zh/news', false)
            ->assertDontSee('/my/news', false)
            ->assertSee('hreflang="zh-Hans"', false);
    }
}
