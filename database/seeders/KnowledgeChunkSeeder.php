<?php

namespace Database\Seeders;

use App\Models\KnowledgeChunk;
use Illuminate\Database\Seeder;

class KnowledgeChunkSeeder extends Seeder
{
    public function run(): void
    {
        KnowledgeChunk::truncate();

        $items = require resource_path('data/witcher3.php');
        foreach ($items as $item) {
            $attrs = $item['attributes'] ?? [];
            $parts = [];
            $parts[] = $item['name'] ?? '';
            if (! empty($item['category'])) {
                $parts[] = 'Categoría: '.$item['category'];
            }
            if (! empty($attrs['race'])) {
                $parts[] = 'Raza: '.$attrs['race'];
            }
            if (! empty($attrs['affiliation'])) {
                $parts[] = 'Afiliación: '.$attrs['affiliation'];
            }
            if (! empty($attrs['aliases'])) {
                $parts[] = 'Alias: '.implode(', ', $attrs['aliases']);
            }
            if (! empty($item['description'])) {
                $parts[] = 'Descripción: '.$item['description'];
            }

            KnowledgeChunk::create([
                'source' => 'witcher3',
                'title' => $item['name'] ?? 'Sin nombre',
                'content' => implode('. ', $parts).'.',
            ]);
        }
    }
}
