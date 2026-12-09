<?php

namespace App\Services;

use App\Models\KnowledgeChunk;
use Illuminate\Support\Collection;

class KnowledgeRetrievalService
{
    public function retrieve(string $message, ?string $source = null, int $limit = 5): Collection
    {
        $query = KnowledgeChunk::query();
        if ($source) {
            $query->where('source', $source);
        }

        $terms = collect(preg_split('/\s+/', mb_strtolower($message)))
            ->filter(fn ($t) => mb_strlen($t) >= 3)
            ->unique()
            ->values();

        if ($terms->isEmpty()) {
            return $query->latest()->limit($limit)->get();
        }

        $query->where(function ($q) use ($terms) {
            foreach ($terms as $term) {
                $q->orWhere('title', 'like', "%{$term}%")
                    ->orWhere('content', 'like', "%{$term}%");
            }
        });

        return $query->limit($limit)->get();
    }
}
