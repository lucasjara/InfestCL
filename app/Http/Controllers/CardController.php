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
            'categories' => ['nullable', 'array'],
            'categories.*' => ['string', 'max:50'],
        ]);

        $name = $validated['name'];
        $type = $validated['type'] ?? '';
        $allowedCategories = $this->resolveAllowedCategories(
            $validated['categories'] ?? [],
            $type
        );
        $categoryList = implode(', ', $allowedCategories);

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
        if ($type) {
            $prompt .= " de tipo {$type}";
        }
        $prompt .= ". Asocia a la descripción una categoría de entre estas opciones: {$categoryList}. "
            .'Considera también el nombre de la carta y el color asociado a cada categoría '
            .'(por ejemplo: azul → water, rojo → fire, verde → nature, morado → magic, negro → dark). '
            .'Responde únicamente con un objeto JSON válido con la forma '
            .'{"description": "texto de la descripción", "category": "clave de la categoría"}, '
            .'sin markdown, sin comillas adicionales ni texto extra.';

        $rawResponse = '';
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
            $rawResponse = trim((string) ($data['candidates'][0]['content']['parts'][0]['text'] ?? ''));
        } catch (\Throwable $e) {
            $rawResponse = '';
        }

        [$description, $category] = $this->parseAiCardResponse($rawResponse);
        $category = $this->resolveCategory($category, $description, $name, $allowedCategories);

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
            'category' => $category,
            'level' => random_int(1, 10),
            'stats' => $stats,
        ]);
    }

    private function resolveAllowedCategories(array $categories, ?string $type): array
    {
        $normalized = array_values(array_unique(array_filter(array_map(
            static fn ($category) => strtolower(trim((string) $category)),
            $categories
        ))));

        if ($normalized !== []) {
            return $normalized;
        }

        $defaultsByType = [
            'pokemon' => ['fire', 'water', 'nature', 'electric', 'psychic', 'metal', 'dark', 'light'],
            'starwars' => ['dark', 'light', 'magic'],
            'dragonball' => ['fire', 'electric', 'light', 'magic'],
            'minecraft' => ['earth', 'nature', 'metal', 'dark'],
            'witcher3' => ['dark', 'magic', 'nature', 'metal'],
            'harrypotter' => ['magic', 'light', 'dark'],
        ];

        return $defaultsByType[strtolower((string) $type)] ?? ['magic', 'fire', 'water', 'nature', 'dark'];
    }

    private function parseAiCardResponse(string $raw): array
    {
        $description = '';
        $category = '';

        $clean = trim($raw);
        $clean = preg_replace('/^```(?:json)?\s*/i', '', $clean) ?? $clean;
        $clean = preg_replace('/\s*```$/', '', $clean) ?? $clean;

        $decoded = json_decode($clean, true);
        if (! is_array($decoded)) {
            $start = strpos($clean, '{');
            $end = strrpos($clean, '}');
            if ($start !== false && $end !== false && $end > $start) {
                $decoded = json_decode(substr($clean, $start, $end - $start + 1), true);
            }
        }

        if (is_array($decoded)) {
            $description = trim((string) ($decoded['description'] ?? ''));
            $category = strtolower(trim((string) ($decoded['category'] ?? '')));
        } elseif ($raw !== '') {
            $description = trim($raw, "\"' \n\r\t");
        }

        if ($description === '') {
            $description = 'Una carta legendaria con poderes misteriosos esperando ser descubiertos.';
        }

        if (mb_strlen($description) > 120) {
            $description = rtrim(mb_substr($description, 0, 117)).'...';
        }

        return [$description, $category];
    }

    private function resolveCategory(string $category, string $description, string $name, array $allowedCategories): string
    {
        $nameHint = $this->inferCategoryFromText($name, $allowedCategories);
        if ($nameHint !== null) {
            return $nameHint;
        }

        $category = strtolower(trim($category));
        if (in_array($category, $allowedCategories, true)) {
            return $category;
        }

        return $this->inferCategoryFromText($description, $allowedCategories)
            ?? $allowedCategories[array_rand($allowedCategories)];
    }

    private function inferCategoryFromText(string $text, array $allowedCategories): ?string
    {
        $normalized = Str::ascii(mb_strtolower($text));
        $keywordsByCategory = $this->categoryKeywords();

        foreach ($allowedCategories as $allowed) {
            foreach ($keywordsByCategory[$allowed] ?? [] as $keyword) {
                if (preg_match('/\b'.preg_quote($keyword, '/').'\b/u', $normalized)) {
                    return $allowed;
                }
            }
        }

        return null;
    }

    private function categoryKeywords(): array
    {
        return [
            'fire' => ['fuego', 'llama', 'incendio', 'brasa', 'ceniza', 'volcan', 'magma', 'flama', 'rojo', 'roja', 'rojos', 'rojas', 'naranja', 'carmesi', 'escarlata'],
            'water' => ['agua', 'mar', 'oceano', 'ola', 'torrente', 'marea', 'lluvia', 'azul', 'azules', 'celeste', 'turquesa', 'cyan', 'cian', 'marino'],
            'nature' => ['naturaleza', 'bosque', 'arbol', 'planta', 'hoja', 'flor', 'selva', 'tierra viva', 'verde', 'verdes', 'esmeralda'],
            'grass' => ['planta', 'hierba', 'vegetal', 'bosque', 'flor', 'hoja', 'selva', 'verde', 'verdes', 'esmeralda'],
            'dark' => ['sombra', 'oscuridad', 'oscuro', 'noche', 'maldicion', 'demonio', 'infierno', 'abismo', 'negro', 'negra', 'negros', 'negras', 'gris', 'grises'],
            'light' => ['luz', 'sagrado', 'celestial', 'angel', 'brillo', 'amanecer', 'divino', 'blanco', 'blanca', 'dorado', 'dorada'],
            'magic' => ['magia', 'hechizo', 'arcano', 'mistico', 'encantamiento', 'portal', 'energia', 'estrella', 'astral', 'cosmos', 'universo', 'morado', 'morada', 'violeta', 'purpura', 'lila'],
            'electric' => ['rayo', 'electrico', 'trueno', 'chispa', 'tormenta', 'amarillo', 'amarilla'],
            'psychic' => ['mental', 'mente', 'psiquico', 'telepatia', 'ilusion', 'sueno', 'rosa', 'rosado', 'rosada'],
            'metal' => ['metal', 'acero', 'hierro', 'armadura', 'maquina', 'robot', 'plateado', 'plateada', 'gris'],
            'steel' => ['metal', 'acero', 'hierro', 'armadura', 'maquina', 'robot', 'plateado', 'plateada', 'gris'],
            'ice' => ['hielo', 'escarcha', 'congelado', 'frio', 'nieve', 'celeste', 'blanco', 'blanca'],
            'earth' => ['tierra', 'roca', 'piedra', 'montana', 'suelo', 'marron', 'marrones', 'cafe'],
            'ground' => ['tierra', 'suelo', 'arena', 'terreno', 'marron', 'marrones', 'cafe'],
            'wind' => ['viento', 'aire', 'brisa', 'tornado'],
            'flying' => ['volador', 'vuelo', 'aire', 'viento', 'cielo'],
            'normal' => ['normal', 'comun', 'corriente'],
            'fighting' => ['lucha', 'combate', 'guerrero', 'pelea'],
            'poison' => ['veneno', 'toxico', 'venenoso', 'acido'],
            'bug' => ['bicho', 'insecto', 'escarabajo'],
            'rock' => ['roca', 'rocoso', 'piedra'],
            'ghost' => ['fantasma', 'espectro', 'alma'],
            'dragon' => ['dragon', 'draga'],
            'fairy' => ['hada', 'feerico'],
        ];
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
}
