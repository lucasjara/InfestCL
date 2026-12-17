<?php

namespace Tests\Feature;

use Tests\TestCase;

class CardGeneratorViewTest extends TestCase
{
    public function test_card_generator_view_includes_ai_and_collection_controls(): void
    {
        $response = $this->get(route('cards.list'));

        $response->assertOk();
        $response->assertSee('Generar con IA');
        $response->assertSee('generate-ai-tooltip', false);
        $response->assertSee('updateAiButtonTooltip', false);
        $response->assertSee('generate-ai-loading-spinner', false);
        $response->assertSee('setAiButtonLoading', false);
        $response->assertSee('id="add-to-collection"', false);
        $response->assertSee('Añadir a mi colección');
        $response->assertSee('id="collection-select"', false);
        $response->assertSee('currentCard = {', false);
        $response->assertSee('...(data.image_url ? { image: data.image_url } : {})', false);
    }
}
