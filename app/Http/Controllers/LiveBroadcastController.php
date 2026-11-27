<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class LiveBroadcastController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Public/LiveBroadcast/Index');
    }
}
