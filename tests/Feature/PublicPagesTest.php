<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    public function test_contact_page_accepts_a_sample_message(): void
    {
        $this->get('/contact')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Public/Contact/Index'));

        $this->post('/contact', [
            'name' => 'Sample Sender',
            'email' => 'sender@example.com',
            'message' => 'Sample note for the preview form.',
        ])->assertRedirect('/contact');
    }

    public function test_unknown_public_path_is_not_found(): void
    {
        $this->get('/not-a-page')->assertNotFound();
    }
}
