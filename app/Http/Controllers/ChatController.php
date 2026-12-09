<?php

namespace App\Http\Controllers;

use App\Contracts\ChatServiceInterface;
use App\Http\Requests\ChatRequest;
use App\Models\ChatMessage;
use App\Models\Conversation;

class ChatController extends Controller
{
    public function __construct(private ChatServiceInterface $chat) {}

    public function chat(ChatRequest $request)
    {
        $validated = $request->validated();

        $conversation = ! empty($validated['conversation_id'])
            ? Conversation::find($validated['conversation_id'])
            : Conversation::create(['user_id' => $request->user()?->id]);

        ChatMessage::create([
            'conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => $validated['message'],
        ]);

        try {
            $reply = $this->chat->reply((string) $validated['message'], $validated['collection'] ?? null);
        } catch (\Throwable $e) {
            return response()->json(['error' => $e->getMessage()], 502);
        }

        ChatMessage::create([
            'conversation_id' => $conversation->id,
            'role' => 'assistant',
            'content' => $reply,
        ]);

        return response()->json([
            'reply' => $reply,
            'conversation_id' => $conversation->id,
        ]);
    }
}
