@extends('layouts.base')

@section('title', 'Carta random | INFEST Chile')

@section('meta_description', 'Visualización de la carta random.')

@section('navigation')
    <x-main-navigation current="cards" />
@endsection

@section('content')
    <main
        class="card-generator-page"
        data-card-image-base-url="{{ asset('images/cards') }}"
        data-card-image-fallback-url="{{ asset('images/cards/dragon-astral.webp') }}"
    >
        <div class="generator-tabs" role="tablist" aria-label="Secciones de la carta">
            <button
                type="button"
                class="generator-tab"
                id="tab-datos"
                role="tab"
                aria-selected="true"
                aria-controls="panel-datos"
                tabindex="0"
                data-tab-target="datos"
            >
                Datos
            </button>
            <button
                type="button"
                class="generator-tab"
                id="tab-carta"
                role="tab"
                aria-selected="false"
                aria-controls="panel-carta"
                tabindex="-1"
                data-tab-target="carta"
            >
                Carta
            </button>
        </div>

        <div class="generator-grid" data-active-tab="datos">

            {{-- IZQUIERDA: FORMULARIO --}}
            <section
                class="generator-panel"
                id="panel-datos"
                role="tabpanel"
                aria-labelledby="tab-datos"
                data-tab-panel="datos"
            >
                <div class="panel-heading">
                    <div>
                        <span class="panel-kicker"><i data-lucide="settings"></i> CONFIGURACIÓN</span>
                        <h2>Datos de la carta</h2>
                    </div>
                </div>

                <form id="card-form">
                    <div class="form-field">
                        <label for="card-name">
                            <i data-lucide="tag"></i> Nombre de la carta
                        </label>
                        <input
                            type="text"
                            id="card-name"
                            value="Dragón Astral"
                            placeholder="Nombre de la carta"
                        >
                    </div>

                    <div class="form-field">
                        <label for="card-description">
                            <i data-lucide="align-left"></i> Descripción
                        </label>
                        <textarea
                            id="card-description"
                            rows="4"
                            placeholder="Describe tu carta..."
                            maxlength="120"
                        >Una criatura ancestral que domina la energía de las estrellas. Su presencia altera el equilibrio del universo.</textarea>
                        <small id="description-counter" class="description-counter">0 / 120</small>
                    </div>

                    <div class="form-row">
                        <div class="form-field">
                            <label for="card-category">
                                <i data-lucide="layers"></i> Categoría
                            </label>
                            <select id="card-category">
                                <option value="magic">Magia</option>
                                <option value="fire">Fuego</option>
                                <option value="water">Agua</option>
                                <option value="nature">Naturaleza</option>
                                <option value="dark">Oscuridad</option>
                            </select>
                        </div>

                        <div class="form-field">
                            <label for="card-level">
                                <i data-lucide="zap"></i> Nivel
                            </label>
                            <input
                                type="number"
                                id="card-level"
                                min="1"
                                max="10"
                                value="5"
                                oninput="this.value = this.value > 10 ? 10 : this.value < 1 && this.value !== '' ? 1 : this.value;"
                            >
                        </div>
                    </div>

                    <div class="form-field">
                        <label for="card-image">
                            <i data-lucide="image"></i> Imagen de la carta
                        </label>
                        <input type="file" id="card-image" accept="image/*">
                    </div>

                    <div class="generate-actions">
                        <button type="button" class="generate-button generate-button--primary">
                            <span class="generate-tag">★ Recomendado</span>
                            <span class="generate-button__main">
                                <i data-lucide="sparkles"></i>
                                Obtener carta
                            </span>
                            <small>Genera una carta<br>con los datos ingresados</small>
                        </button>
                        <button type="button" class="generate-button generate-button--ai" aria-describedby="generate-ai-tooltip">
                            <span class="generate-button__main">
                                <i data-lucide="bot"></i>
                                Generar con IA
                            </span>
                            <small>Crea contenido dinámico<br>con inteligencia artificial</small>
                            <span id="generate-ai-tooltip" class="generate-ai-tooltip" role="tooltip">
                                Con el "Nombre de la carta" se obtendrá el resto de los datos
                            </span>
                        </button>
                        <button type="button" class="generate-button generate-button--api">
                            <span class="generate-button__main">
                                <i data-lucide="globe"></i>
                                Obtener desde API
                            </span>
                            <small>Obtén información desde<br>una fuente externa</small>
                        </button>
                    </div>
                </form>
            </section>

            {{-- DERECHA: RESULTADO --}}
            <section
                class="result-panel"
                id="panel-carta"
                role="tabpanel"
                aria-labelledby="tab-carta"
                data-tab-panel="carta"
            >
                <div class="panel-heading">
                    <div>
                        <span class="panel-kicker"><i data-lucide="bar-chart-3"></i> RESULTADO</span>
                        <h2>Tu carta obtenida</h2>
                    </div>
                    <div class="result-actions">
                        <select
                            id="collection-select"
                            class="collection-select"
                            aria-label="Colección destino"
                            disabled
                        >
                            <option value="">Sin colecciones</option>
                        </select>
                        <button
                            type="button"
                            id="add-to-collection"
                            class="add-to-collection-button"
                            disabled
                        >
                            Añadir a mi colección
                        </button>
                        <p id="collection-action-status" class="collection-action-status" aria-live="polite"></p>
                    </div>
                </div>

                <div class="card-result">
                    <div class="card-3d-stage">
                        <div class="generated-card card-3d">
                            <div class="generated-card-header">
                                <h3 id="preview-name">Dragón Astral</h3>
                                <span id="preview-category">MAGIA</span>
                            </div>

                            <div class="generated-card-image">
                                <img
                                    id="preview-image"
                                    src="{{ asset('images/cards/dragon-astral.webp') }}"
                                    alt="Imagen de la carta"
                                >
                            </div>

                            <div class="generated-card-description">
                                <p id="preview-description">
                                    Una criatura ancestral que domina la energía
                                    de las estrellas. Su presencia altera el
                                    equilibrio del universo.
                                </p>
                            </div>

                            <div class="generated-card-footer">
                                <span id="preview-number">#0042</span>

                                <div id="preview-level" class="card-level-dots">
                                    ● ● ● ● ●
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    </main>

    <x-card-reveal />

    <div id="card-loading" class="card-loading" style="display:none;">
        <div class="card-loading-spinner"></div>
    </div>
@endsection

@push('scripts')
    @vite(['resources/js/cards/index.js'])
@endpush

@push('head')
    @vite('resources/js/album/cardToCollection.js')
@endpush
