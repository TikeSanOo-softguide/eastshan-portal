<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocaleSeparationTest extends TestCase
{
    public function test_admin_and_public_locales_stay_independent(): void
    {
        $this->withSession(['locale' => 'zh'])->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'zh'));

        $this->get('/mongla/admin')->assertRedirect('/login');

        $this->withSession(['locale' => 'zh'])->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'zh'));

        $this->get('/admin')->assertRedirect('/mongla/admin');
    }
}
