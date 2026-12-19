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
        $response->assertSee('Obtener por API');
        $response->assertSee('id="add-to-collection"', false);
        $response->assertSee('Añadir a mi colección');
        $response->assertSee('id="collection-select"', false);
        $response->assertSee('data-card-image-base-url', false);
        $response->assertSee('data-card-image-fallback-url', false);
        $response->assertSee('role="tablist"', false);
        $response->assertSee('id="tab-datos"', false);
        $response->assertSee('id="tab-carta"', false);
        $response->assertSee('aria-controls="panel-datos"', false);
        $response->assertSee('aria-controls="panel-carta"', false);
        $response->assertSee('role="tabpanel"', false);
        $response->assertSee('data-tab-panel="datos"', false);
        $response->assertSee('data-tab-panel="carta"', false);
    }
}
