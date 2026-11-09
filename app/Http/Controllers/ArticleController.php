<?php

namespace App\Http\Controllers;

use App\Enums\ArticleCategory;
use App\Http\Resources\ArticleResource;
use App\Http\Resources\ArticleSummaryResource;
use App\Models\Article;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class ArticleController extends Controller
{
    public function index(Request $request): Response
    {
        $category = $request->route('category');
        $resolved = $this->resolveCategory($category) ?? ArticleCategory::Knowledge;

        if ($category !== null && $category !== '' && ! $this->resolveCategory($category)) {
            throw new NotFoundHttpException;
        }

        // Temporary preview: same Daily News sample cards as /news.
        return Inertia::render('Public/Articles/Index', [
            'category' => $resolved->value,
        ]);
    }

    public function show(Request $request): Response
    {
        $category = $request->route('category');
        $slug = $request->route('slug');
        $resolved = $this->resolveCategory($category);

        if (! $resolved) {
            throw new NotFoundHttpException;
        }

        $article = Article::query()
            ->published()
            ->with(['author:id,name'])
            ->where('category', $resolved)
            ->where('slug', $slug)
            ->firstOrFail();

        $related = Article::query()
            ->published()
            ->with(['author:id,name'])
            ->where('category', $resolved)
            ->where('id', '!=', $article->id)
            ->ordered()
            ->limit(3)
            ->get();

        return Inertia::render('Public/Articles/Show', [
            'article' => (new ArticleResource($article))->resolve(),
            'related' => ArticleSummaryResource::collection($related)->resolve(),
        ]);
    }

    private function resolveCategory(mixed $category): ?ArticleCategory
    {
        if (! is_string($category) || $category === '') {
            return null;
        }

        return ArticleCategory::tryFrom($category);
    }
}
