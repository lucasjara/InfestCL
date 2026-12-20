<?php

use App\Http\Controllers\AlbumShareController;
use App\Http\Controllers\CardController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\TournamentController;
use App\Http\Middleware\PublicApiHeaders;
use Illuminate\Support\Facades\Route;

// Public API
Route::middleware([
    PublicApiHeaders::class,
    'throttle:public-api',
])->group(function () {

    Route::get('/events', function () {
        return response()->json(
            require resource_path('data/events.php')
        );
    });

    Route::get('/witcher3', function () {
        return response()->json(
            require resource_path('data/witcher3.php')
        );
    });

    Route::get('/questions', function () {
        $questions = require resource_path('data/questions.php');

        $first = $questions[0] ?? null;
        if (is_array($first) && ! array_key_exists('question', $first)) {
            $questions = array_merge(...array_values($questions));
        }

        shuffle($questions);

        $selected = array_slice($questions, 0, 10);

        return response()->json([
            'response_code' => 0,
            'results' => $selected,
        ]);
    });

    Route::post('/chat', [ChatController::class, 'chat']);

    Route::post('/tournaments', [
        TournamentController::class,
        'generate',
    ]);

});

// AI card generation (outside public-api throttle for testing)
Route::middleware([
    PublicApiHeaders::class,
    'throttle:uploads',
])->group(function () {

    Route::post('/cards/upload-image', [
        CardController::class,
        'uploadImage',
    ]);

    Route::post('/cards/generate-ai', [CardController::class, 'generateAI']);

});

Route::middleware('throttle:public-api')->group(function () {

    Route::post('/album-shares', [
        AlbumShareController::class,
        'store',
    ])->name('album-shares.store');

    Route::get('/album-shares/{token}', [
        AlbumShareController::class,
        'show',
    ])->name('album-shares.show');

});
