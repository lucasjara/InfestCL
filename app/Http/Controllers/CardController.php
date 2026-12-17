<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CardController extends Controller
{
    public function uploadImage(Request $request)
    {
        $validated = $request->validate([
            'image' => [
                'required',
                'image',
                'mimes:jpeg,png,webp',
                'max:5120',
                'dimensions:max_width=3000,max_height=3000',
            ],
        ]);

        $image = $validated['image'];

        $extension = $image->extension();

        $filename = Str::uuid().'.'.$extension;

        $path = $image->storeAs(
            'cards',
            $filename,
            'public'
        );

        return response()->json([
            'success' => true,
            'url' => Storage::disk('public')->url($path),
        ], 201);
    }

    public function generateAI(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:50'],
            'type' => ['nullable', 'string', 'max:50'],
        ]);

        $name = $validated['name'];
        $category = $validated['category'] ?? '';
        $type = $validated['type'] ?? '';

        $apiKey = (string) config('services.gemini.api_key');
        if (! $apiKey) {
            return response()->json(['success' => false, 'error' => 'GEMINI_API_KEY no configurada'], 503);
        }

        $model = (string) config('services.gemini.model', 'gemini-3.5-flash-lite');
        $caBundle = config('services.gemini.ca_bundle');
        $geminiRequest = Http::timeout(30);

        if (is_string($caBundle) && $caBundle !== '') {
            if (! is_file($caBundle) || ! is_readable($caBundle)) {
                return response()->json(['success' => false, 'error' => 'Bundle CA de Gemini no válido'], 503);
            }

            $geminiRequest = $geminiRequest->withOptions(['verify' => $caBundle]);
        }

        $prompt = "Genera una descripción épica y concisa (máximo 120 caracteres) para una carta de juego llamada \"{$name}\"";
        if ($category) {
            $prompt .= " de categoría {$category}";
        }
        if ($type) {
            $prompt .= " de tipo {$type}";
        }
        $prompt .= '. Estilo fantasy/TCG. Solo devuelve la descripción, sin comillas ni prefijos.';

        try {
            $response = $geminiRequest->post(
                "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}",
                [
                    'contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]],
                ]
            );

            if (! $response->successful()) {
                throw new \Exception('Error al consultar Gemini: '.$response->body());
            }

            $data = $response->json();
            $description = trim($data['candidates'][0]['content']['parts'][0]['text'] ?? '', "\"' \n\r\t");
            if (mb_strlen($description) > 120) {
                $description = mb_substr($description, 0, 117).'...';
            }
        } catch (\Throwable $e) {
            $description = 'Una carta legendaria con poderes misteriosos esperando ser descubiertos.';
        }

        $imagePrompt = "TCG card art, fantasy character, {$name}, {$category}, epic style, detailed, vibrant, game card illustration";
        $imageUrl = null;
        try {
            $imageResponse = Http::withoutVerifying()->timeout(60)->get(
                'https://image.pollinations.ai/prompt/'.urlencode($imagePrompt)
            );
            if ($imageResponse->successful()) {
                $imageUrl = 'https://image.pollinations.ai/prompt/'.urlencode($imagePrompt);
            }
        } catch (\Throwable $e) {
            // Image generation is optional; continue without image
        }

        $stats = $this->generateStats($category, $type);

        return response()->json([
            'success' => true,
            'description' => $description,
            'image_url' => $imageUrl,
            'category' => $category ?: $this->suggestCategory($type),
            'level' => random_int(3, 8),
            'stats' => $stats,
        ]);
    }

    private function generateStats(?string $category, ?string $type): array
    {
        $base = [
            'attack' => random_int(40, 90),
            'defense' => random_int(30, 85),
            'hp' => random_int(50, 120),
            'speed' => random_int(20, 80),
        ];

        $categoryMods = [
            'fire' => ['attack' => 1.2, 'speed' => 1.1, 'defense' => 0.9],
            'water' => ['defense' => 1.2, 'hp' => 1.1, 'attack' => 0.9],
            'nature' => ['hp' => 1.2, 'defense' => 1.1, 'speed' => 0.9],
            'dark' => ['attack' => 1.15, 'speed' => 1.1],
            'light' => ['defense' => 1.15, 'hp' => 1.1],
            'magic' => ['attack' => 1.1, 'speed' => 1.05],
            'electric' => ['speed' => 1.25, 'attack' => 1.1],
            'ice' => ['defense' => 1.2, 'hp' => 1.1],
            'earth' => ['defense' => 1.15, 'hp' => 1.1, 'speed' => 0.85],
            'wind' => ['speed' => 1.2, 'attack' => 1.1],
            'metal' => ['defense' => 1.25, 'hp' => 1.1],
            'psychic' => ['attack' => 1.2, 'speed' => 1.1],
        ];

        $mods = $categoryMods[strtolower($category ?? '')] ?? [];
        foreach ($mods as $stat => $mult) {
            if (isset($base[$stat])) {
                $base[$stat] = (int) min(100, max(10, $base[$stat] * $mult));
            }
        }

        return $base;
    }

    private function suggestCategory(?string $type): string
    {
        $categories = [
            'pokemon' => ['fire', 'water', 'nature', 'electric', 'psychic', 'metal', 'dark', 'light'],
            'starwars' => ['dark', 'light', 'magic'],
            'dragonball' => ['fire', 'electric', 'light', 'magic'],
            'minecraft' => ['earth', 'nature', 'metal', 'dark'],
            'witcher3' => ['dark', 'magic', 'nature', 'metal'],
            'harrypotter' => ['magic', 'light', 'dark'],
        ];

        $list = $categories[strtolower($type ?? '')] ?? ['magic', 'fire', 'water', 'nature', 'dark', 'light'];

        return $list[array_rand($list)];
    }
}
