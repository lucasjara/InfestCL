<?php

namespace App\Services;

use App\Contracts\ChatServiceInterface;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class GeminiChatService implements ChatServiceInterface
{
    public function __construct(private KnowledgeRetrievalService $retriever) {}

    public function reply(string $message, ?string $collection = null): string
    {
        $apiKey = (string) config('services.gemini.api_key');
        if ($apiKey === '') {
            throw new RuntimeException('GEMINI_API_KEY no configurada');
        }

        $model = (string) config('services.gemini.model');

        $chunks = $this->retriever->retrieve($message, $collection);
        $context = $chunks->map(fn ($c) => "- {$c->title}: {$c->content}")->implode("\n");

        $system = 'Eres un asistente de la Biblioteca de INFEST Chile. Responde en español, de forma concisa y amable. '
            .'Usa la información proporcionada como base principal. Además, puedes añadir una breve descripción general del personaje usando tu conocimiento general. '
            .'Si la pregunta no se puede responder con la información base, dilo y pide aclaración al usuario. '
            .'Si la pregunta es ambigua (por ejemplo padre biológico vs adoptivo), pide aclaración. '
            .'Cuando el usuario dé el nombre de un personaje, responde en una o dos frases con el formato: "Encontré a <nombre>. <breve descripción general del personaje>. ¿Quieres ver más de este personaje?" '
            ."Información disponible:\n{$context}";

        $caBundle = config('services.gemini.ca_bundle');
        $request = Http::timeout(30);

        if ($caBundle !== null && $caBundle !== '') {
            if (! is_string($caBundle) || ! is_file($caBundle) || ! is_readable($caBundle)) {
                throw new RuntimeException('El bundle CA configurado para Gemini no es válido.');
            }

            $request = $request->withOptions(['verify' => $caBundle]);
        }

        try {
            $response = $request->post(
                "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}",
                [
                    'system_instruction' => ['parts' => [['text' => $system]]],
                    'contents' => [['role' => 'user', 'parts' => [['text' => $message]]]],
                ]
            );
        } catch (ConnectionException $exception) {
            throw new RuntimeException('No se pudo conectar con Gemini.', 0, $exception);
        }

        if (! $response->successful()) {
            throw new RuntimeException('Gemini devolvió un error HTTP '.$response->status().'.');
        }

        $data = $response->json();
        $reply = $data['candidates'][0]['content']['parts'][0]['text'] ?? null;

        if (! is_string($reply) || trim($reply) === '') {
            throw new RuntimeException('Gemini no devolvió una respuesta.');
        }

        return trim($reply);
    }
}
