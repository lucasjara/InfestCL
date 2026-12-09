<?php

namespace App\Providers;

use App\Contracts\ChatServiceInterface;
use App\Services\GeminiChatService;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(ChatServiceInterface::class, GeminiChatService::class);
    }

    public function boot(): void
    {
        RateLimiter::for('public-api', function (Request $request) {
            return Limit::perMinute(
                max(1, (int) config('api.rate_limit', 60))
            )
                ->by($request->ip())
                ->response(fn (Request $request, array $headers) => $this->rateLimitResponse($headers)
                );
        });

        RateLimiter::for('uploads', function (Request $request) {
            return Limit::perMinute(5)
                ->by($request->ip())
                ->response(fn (Request $request, array $headers) => $this->rateLimitResponse($headers)
                );
        });

        RateLimiter::for('achievements', function (Request $request) {
            return Limit::perMinute(30)
                ->by($request->user()?->id ?? $request->ip());
        });

        RateLimiter::for('google-auth', function (Request $request) {
            return Limit::perMinute(10)
                ->by($request->ip());
        });
    }

    private function rateLimitResponse(array $headers = [])
    {
        $securityHeaders = [
            'Cache-Control' => 'no-store, no-cache, must-revalidate, max-age=0',
            'Pragma' => 'no-cache',
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'DENY',
            'Referrer-Policy' => 'no-referrer',
        ];

        return response()->json(
            [
                'message' => 'Demasiadas solicitudes. Intenta nuevamente más tarde.',
            ],
            429,
            array_merge($headers, $securityHeaders)
        );
    }
}
