<?php

namespace Tests\Feature;

use App\Models\Article;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class NewsLiteratureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(DatabaseSeeder::class);
    }

    public function test_news_index_renders_frontend_page(): void
    {
        $this->get('/news')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/News/Index'));
    }

    public function test_articles_index_shows_daily_news_preview(): void
    {
        foreach (['knowledge', 'literary', 'news'] as $category) {
            $this->get('/articles/'.$category)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('Public/Articles/Index')
                    ->where('category', $category));
        }
    }

    public function test_article_detail_includes_reading_time_and_share_url(): void
    {
        $article = Article::query()->published()->where('category', 'knowledge')->firstOrFail();

        $this->get('/articles/'.$article->category->value.'/'.$article->slug)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Articles/Show')
                ->where('article.slug', $article->slug)
                ->has('article.body_html')
                ->has('article.reading_time')
                ->has('article.share_url')
                ->has('article.available_locales')
                ->has('related')
                ->missing('article.created_at'));
    }

    public function test_article_missing_locale_sets_notice_flag(): void
    {
        $article = Article::query()
            ->published()
            ->where('slug', 'like', 'sample-placeholder-field-guide%')
            ->firstOrFail();

        $this->withSession(['locale' => 'zh'])
            ->get('/articles/'.$article->category->value.'/'.$article->slug)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Articles/Show')
                ->where('article.missing_translation', true)
                ->where('article.available_locales', function ($locales) {
                    $codes = collect($locales)->all();

                    return in_array('en', $codes, true)
                        && in_array('my', $codes, true)
                        && ! in_array('zh', $codes, true);
                }));
    }

    public function test_search_returns_like_results(): void
    {
        $this->get('/search?q=Sample')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Search/Index')
                ->where('filters.q', 'Sample')
                ->has('results.data')
                ->has('results.meta'));
    }

    public function test_rss_feed_per_locale(): void
    {
        $this->get('/feed.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/rss+xml; charset=UTF-8')
            ->assertSee('<rss', false)
            ->assertSee('Sample Desk', false);
    }
}
