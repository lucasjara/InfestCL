<?php

namespace Tests\Feature;

use Tests\TestCase;

class CardGeneratorViewTest extends TestCase
{
    public function test_card_generator_view_includes_generator_and_collection_controls(): void
    {
        $response = $this->get(route('cards.list'));

        $response->assertOk();
        $response->assertSee('id="card-form"', false);
        $response->assertSee('id="card-name"', false);
        $response->assertSee('id="card-description"', false);
        $response->assertSee('id="card-category"', false);
        $response->assertSee('id="card-level"', false);
        $response->assertSee('id="card-image"', false);
        $response->assertSee('Generar con IA');
        $response->assertSee('id="generate-ai-tooltip"', false);
        $response->assertSee('Obtener desde API');
        $response->assertSee('id="add-to-collection"', false);
        $response->assertSee('Añadir a mi colección');
        $response->assertSee('id="collection-select"', false);
        $response->assertSee('data-card-image-base-url', false);
        $response->assertSee('data-card-image-fallback-url', false);
    }
}
