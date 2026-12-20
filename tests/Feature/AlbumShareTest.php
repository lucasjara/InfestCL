<?php

namespace Tests\Feature;

use App\Models\AlbumShare;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AlbumShareTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    public function test_share_is_created_with_a_24_hour_public_url(): void
    {
        Carbon::setTestNow('2026-12-20 12:00:00');

        $payload = [
            'collection' => [
                'id' => 'default',
                'name' => 'Álbum Pokémon',
            ],
            'cards' => [
                [
                    'card' => [
                        'id' => 'pokemon-25',
                        'name' => 'Pikachu',
                        'type' => 'pokemon',
                        'imageUrl' => 'https://infest.test/cards/pikachu.webp',
                    ],
                    'quantity' => 2,
                ],
            ],
        ];

        $response = $this->postJson(route('album-shares.store'), $payload);

        $response->assertCreated();
        $response->assertJsonStructure(['url', 'token', 'expires_at']);
        $this->assertDatabaseHas('album_shares', [
            'token' => $response->json('token'),
            'expires_at' => '2026-12-21 12:00:00',
        ]);

        $showResponse = $this->getJson($response->json('url'));

        $showResponse->assertOk();
        $showResponse->assertExactJson($payload);
    }

    public function test_expired_share_returns_gone_and_is_deleted(): void
    {
        $share = AlbumShare::create([
            'token' => 'expired-token',
            'payload' => [
                'collection' => ['id' => 'default', 'name' => 'Predeterminada'],
                'cards' => [],
            ],
            'expires_at' => now()->subMinute(),
        ]);

        $response = $this->getJson(route('album-shares.show', ['token' => $share->token]));

        $response->assertGone();
        $response->assertJson(['message' => 'El enlace ha expirado.']);
        $this->assertDatabaseMissing('album_shares', ['token' => $share->token]);
    }

    public function test_unknown_share_returns_not_found(): void
    {
        $response = $this->getJson(route('album-shares.show', ['token' => 'missing-token']));

        $response->assertNotFound();
        $response->assertJson(['message' => 'Enlace no encontrado.']);
    }

    public function test_share_requires_at_least_one_card(): void
    {
        $response = $this->postJson(route('album-shares.store'), [
            'collection' => ['id' => 'default', 'name' => 'Predeterminada'],
            'cards' => [],
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors('cards');
    }
}
