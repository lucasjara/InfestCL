<?php

namespace Tests\Feature;

use App\Models\KnowledgeChunk;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ChatControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_gemini_character_description_for_a_matching_character(): void
    {
        config([
            'services.gemini.api_key' => 'test-gemini-key',
            'services.gemini.model' => 'gemini-test-model',
        ]);
        KnowledgeChunk::create([
            'source' => 'witcher3',
            'title' => 'Geralt de Rivia',
            'content' => 'Geralt es conocido como el Lobo Blanco.',
        ]);

        $endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-test-model:generateContent?key=test-gemini-key';
        Http::preventStrayRequests();
        Http::fake([
            $endpoint => Http::response([
                'candidates' => [[
                    'content' => [
                        'parts' => [[
                            'text' => 'Geralt de Rivia es el Lobo Blanco. ¿Quieres ver más de este personaje?',
                        ]],
                    ],
                ]],
            ]),
        ]);

        $response = $this->postJson('/api/chat', [
            'message' => 'Geralt de Rivia',
            'collection' => 'witcher3',
        ]);

        $response->assertOk()
            ->assertJsonPath('reply', 'Geralt de Rivia es el Lobo Blanco. ¿Quieres ver más de este personaje?')
            ->assertJsonStructure(['conversation_id']);

        $conversationId = $response->json('conversation_id');
        $this->assertDatabaseHas('chat_messages', [
            'conversation_id' => $conversationId,
            'role' => 'user',
            'content' => 'Geralt de Rivia',
        ]);
        $this->assertDatabaseHas('chat_messages', [
            'conversation_id' => $conversationId,
            'role' => 'assistant',
            'content' => 'Geralt de Rivia es el Lobo Blanco. ¿Quieres ver más de este personaje?',
        ]);

        Http::assertSent(fn (Request $request): bool => $request->url() === $endpoint
            && $request['contents'][0]['parts'][0]['text'] === 'Geralt de Rivia'
            && str_contains($request['system_instruction']['parts'][0]['text'], 'Lobo Blanco')
        );
    }
}
