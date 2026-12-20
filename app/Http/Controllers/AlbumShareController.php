<?php

namespace App\Http\Controllers;

use App\Models\AlbumShare;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AlbumShareController extends Controller
{
    private const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024;

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'collection' => ['required', 'array'],
            'collection.id' => ['required', 'string', 'max:255'],
            'collection.name' => ['required', 'string', 'max:255'],
            'cards' => ['required', 'array', 'min:1', 'max:500'],
            'cards.*.card' => ['required', 'array'],
            'cards.*.card.id' => ['required', 'string', 'max:255'],
            'cards.*.card.name' => ['required', 'string', 'max:255'],
            'cards.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
        ]);

        $collection = $request->input('collection');
        $cards = array_map(
            static fn (array $entry): array => [
                'card' => $entry['card'],
                'quantity' => (int) $entry['quantity'],
            ],
            $request->input('cards')
        );

        $payload = [
            'collection' => [
                'id' => (string) $collection['id'],
                'name' => (string) $collection['name'],
            ],
            'cards' => $cards,
        ];

        $encoded = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if ($encoded === false || strlen($encoded) > self::MAX_PAYLOAD_BYTES) {
            return response()->json([
                'message' => 'La colección es demasiado grande para compartirla.',
            ], 422);
        }

        do {
            $token = Str::random(20);
        } while (AlbumShare::query()->where('token', $token)->exists());

        $share = AlbumShare::create([
            'token' => $token,
            'payload' => $payload,
            'expires_at' => now()->addHours(24),
        ]);

        return response()->json([
            'url' => route('album-shares.show', ['token' => $share->token]),
            'token' => $share->token,
            'expires_at' => $share->expires_at->toIso8601String(),
        ], 201);
    }

    public function show(string $token): JsonResponse
    {
        $share = AlbumShare::query()->where('token', $token)->first();

        if (! $share) {
            return response()->json([
                'message' => 'Enlace no encontrado.',
            ], 404);
        }

        if ($share->expires_at->isPast()) {
            $share->delete();

            return response()->json([
                'message' => 'El enlace ha expirado.',
            ], 410);
        }

        return response()->json($share->payload, 200, [
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
        ]);
    }
}
