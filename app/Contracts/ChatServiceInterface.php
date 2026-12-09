<?php

namespace App\Contracts;

interface ChatServiceInterface
{
    public function reply(string $message, ?string $collection = null): string;
}
