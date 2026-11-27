<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    /** Static sample ids. These pages do not read the database. */
    private const COLLECTIONS = [
        1 => 'events',
        2 => 'events',
        3 => 'visits',
        4 => 'visits',
        5 => 'visits',
        6 => 'events',
        7 => 'events',
        8 => 'events',
        9 => 'visits',
        10 => 'visits',
    ];

    public function __invoke(?string $collection = null): Response
    {
        return Inertia::render('Public/Gallery/Index', [
            'collection' => $collection ?? 'all',
        ]);
    }

    public function show(string $collection, int $id): Response
    {
        if ((self::COLLECTIONS[$id] ?? null) !== $collection) {
            abort(404);
        }

        return Inertia::render('Public/Gallery/Show', [
            'id' => $id,
            'collection' => $collection,
        ]);
    }
}
