<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Public/News/Index');
    }

    public function show(int $id): Response
    {
        abort_unless($id >= 1 && $id <= 9, 404);

        return Inertia::render('Public/News/Show', [
            'id' => $id,
        ]);
    }
}
