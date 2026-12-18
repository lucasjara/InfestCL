@extends('layouts.base')

@section('title', 'Biblioteca | INFEST Chile')

@section('meta_description', 'Biblioteca de los elementos usados para crear cartas: Pokémon, Star Wars, Dragon Ball y más.')

@section('navigation')
    <x-experience-navigation current="experiences" />
@endsection

@section('styles')
    .biblioteca-page {
        padding-block: clamp(1.5rem, 5vw, 3rem);
    }

    .biblioteca-heading {
        max-width: 760px;
        margin-bottom: 2rem;
    }

    .biblioteca-heading p {
        margin: 0 0 .45rem;
        color: var(--muted);
        font-size: .72rem;
        font-weight: 800;
        letter-spacing: .12em;
        text-transform: uppercase;
    }

    .biblioteca-heading h1 {
        margin: 0;
        font-size: clamp(2.25rem, 7vw, 4.75rem);
        letter-spacing: -.07em;
        line-height: .95;
    }

    .biblioteca-toolbar {
        display: flex;
        flex-direction: column;
        gap: .75rem;
        align-items: stretch;
        margin-bottom: 1.5rem;
    }

    .biblioteca-search {
        width: 100%;
        padding: .7rem .9rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--surface);
        color: var(--ink);
        font: inherit;
    }

    .biblioteca-categories,
    .biblioteca-generations,
    .biblioteca-poketypes {
        display: flex;
        flex-wrap: wrap;
        gap: .4rem;
    }

    .biblioteca-category,
    .biblioteca-generation,
    .biblioteca-poketype {
        padding: .35rem .7rem;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--surface);
        color: var(--muted);
        font-size: .75rem;
        font-weight: 700;
        cursor: pointer;
    }

    .biblioteca-category.is-active,
    .biblioteca-generation.is-active,
    .biblioteca-poketype.is-active {
        border-color: var(--violet);
        background: var(--violet);
        color: #fff;
    }

    .biblioteca-type {
        padding: .55rem .9rem;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--surface);
        color: var(--ink);
        font-size: .82rem;
        font-weight: 700;
        cursor: pointer;
        transition: border-color .15s, background .15s, color .15s;
    }

    .biblioteca-type.is-active {
        border-color: var(--violet);
        background: var(--violet);
        color: #fff;
    }

    .biblioteca-type:disabled {
        opacity: .5;
        cursor: not-allowed;
    }

    .biblioteca-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 1rem;
    }

    .biblioteca-card {
        border: 1px solid var(--line);
        border-radius: 16px;
        background: var(--surface);
        overflow: hidden;
        cursor: pointer;
        transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease;
    }

    .biblioteca-card:hover {
        transform: translateY(-4px);
        border-color: var(--violet);
        box-shadow: 0 18px 40px rgb(23 21 27 / 10%);
    }

    .biblioteca-card-image {
        aspect-ratio: 1 / 1;
        display: grid;
        place-items: center;
        background: var(--facets);
        padding: .5rem;
    }

    .biblioteca-card-image img {
        max-width: 85%;
        max-height: 85%;
        width: auto;
        height: auto;
        object-fit: contain;
    }

    .biblioteca-card-body {
        padding: .75rem;
        text-align: center;
    }

    .biblioteca-card-number {
        color: var(--muted);
        font-size: .72rem;
        font-weight: 800;
        letter-spacing: .08em;
    }

    .biblioteca-card-name {
        margin: .25rem 0 0;
        font-size: .95rem;
        font-weight: 700;
        text-transform: capitalize;
    }

    .biblioteca-status {
        margin: 1rem 0;
        color: var(--muted);
    }

    .biblioteca-loadmore {
        display: block;
        margin: 1.5rem auto 0;
        padding: .7rem 1.4rem;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--surface);
        color: var(--ink);
        font-weight: 700;
        cursor: pointer;
    }

    .biblioteca-sentinel {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 60px;
        margin-top: 1rem;
    }

    .biblioteca-sentinel-loader {
        width: 28px;
        height: 28px;
        border: 3px solid var(--line);
        border-top-color: var(--violet);
        border-radius: 50%;
        animation: biblioteca-spin .8s linear infinite;
    }

    .biblioteca-sentinel-loader[hidden] {
        display: none;
    }

    @keyframes biblioteca-spin {
        to { transform: rotate(360deg); }
    }

    .biblioteca-view-toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--surface);
        color: var(--ink);
        cursor: pointer;
        transition: border-color .15s, background .15s, color .15s;
        margin-left: auto;
    }

    .biblioteca-view-toggle:hover {
        border-color: var(--violet);
        color: var(--violet);
    }

    .biblioteca-view-toggle[aria-pressed="true"] .icon-grid {
        display: none;
    }

    .biblioteca-view-toggle[aria-pressed="true"] .icon-list {
        display: block;
    }

    .biblioteca-view-toggle[aria-pressed="false"] .icon-grid {
        display: block;
    }

    .biblioteca-view-toggle[aria-pressed="false"] .icon-list {
        display: none;
    }

    .biblioteca-grid.is-expanded {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    }

    .biblioteca-grid.is-expanded .biblioteca-card-image img {
        width: 120px;
        height: 120px;
        max-width: 120px;
        max-height: 120px;
        object-fit: contain;
    }

    .biblioteca-grid.is-expanded .biblioteca-card-body {
        padding: 1rem;
    }

    .biblioteca-grid.is-expanded .biblioteca-card-name {
        font-size: 1rem;
    }

    .biblioteca-grid.is-compact {
        grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    }

    .biblioteca-grid.is-compact .biblioteca-card-image img {
        width: 70px;
        height: 70px;
        max-width: 70px;
        max-height: 70px;
        object-fit: contain;
    }

    .biblioteca-detail {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: clamp(1rem, 3vw, 2rem);
        align-items: center;
        text-align: center;
    }

    .biblioteca-detail-image {
        display: grid;
        min-width: 0;
        place-items: center;
    }

    .biblioteca-detail-image img {
        display: block;
        width: min(100%, 380px);
        aspect-ratio: 1;
        object-fit: contain;
    }

    .biblioteca-detail-copy {
        min-width: 0;
        text-align: center;
    }

    .biblioteca-detail-copy p {
        margin: 0 0 .75rem;
    }

    .biblioteca-detail-copy p:last-child {
        margin-bottom: 0;
    }

    .pokemon-detail-types {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: .45rem;
        margin-bottom: 1rem;
    }

    .pokemon-type-tag {
        padding: .3rem .7rem;
        border: 1px solid color-mix(in srgb, var(--pokemon-type-color) 45%, var(--line));
        border-radius: 999px;
        background: color-mix(in srgb, var(--pokemon-type-color) 18%, var(--surface));
        color: var(--ink);
        font-size: .78rem;
        font-weight: 750;
        text-transform: capitalize;
    }

    .pokemon-detail-measures {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .6rem;
        margin: 0 0 1rem;
    }

    .pokemon-detail-measure {
        padding: .65rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--facets);
    }

    .pokemon-detail-measure-label {
        display: block;
        margin-bottom: .2rem;
        color: var(--muted);
        font-size: .72rem;
        font-weight: 700;
    }

    .pokemon-detail-stats {
        display: grid;
        gap: .6rem;
        margin-top: 1.1rem;
        text-align: left;
    }

    .pokemon-detail-stats-heading {
        display: flex;
        justify-content: space-between;
        gap: .5rem;
        margin-bottom: .15rem;
        font-size: .8rem;
    }

    .pokemon-detail-stats-scale {
        color: var(--muted);
        font-size: .72rem;
    }

    .pokemon-detail-stat {
        display: grid;
        grid-template-columns: minmax(6.5rem, 8rem) minmax(3rem, 1fr) 2rem;
        align-items: center;
        gap: .55rem;
        font-size: .76rem;
    }

    .pokemon-detail-stat-label {
        color: var(--muted);
    }

    .pokemon-detail-stat-value {
        font-variant-numeric: tabular-nums;
        font-weight: 750;
        text-align: right;
    }

    .pokemon-detail-stat progress {
        width: 100%;
        height: .6rem;
        overflow: hidden;
        appearance: none;
        border: 0;
        border-radius: 999px;
        background: var(--line);
    }

    .pokemon-detail-stat progress::-webkit-progress-bar {
        border-radius: 999px;
        background: var(--line);
    }

    .pokemon-detail-stat progress::-webkit-progress-value {
        border-radius: 999px;
        background: var(--violet);
    }

    .pokemon-detail-stat progress::-moz-progress-bar {
        border-radius: 999px;
        background: var(--violet);
    }

    .pokemon-detail-description {
        margin-top: 1rem !important;
        font-size: .9rem;
        line-height: 1.5;
    }

    .dragonball-detail-tags {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: .5rem;
        margin-bottom: 1rem;
    }

    .dragonball-detail-tag {
        padding: .4rem .75rem;
        border: 1px solid color-mix(in srgb, var(--violet) 40%, var(--line));
        border-radius: 999px;
        background: color-mix(in srgb, var(--violet) 15%, var(--surface));
        color: var(--ink);
        font-size: .8rem;
        line-height: 1.4;
    }

    .dragonball-detail-stats {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .7rem;
    }

    .dragonball-detail-stat {
        min-width: 0;
        padding: .8rem;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--facets);
        text-align: center;
    }

    .dragonball-detail-stat-label {
        display: block;
        color: var(--muted);
        font-size: .75rem;
        font-weight: 750;
        text-transform: uppercase;
        letter-spacing: .04em;
    }

    .dragonball-detail-stat-value {
        display: block;
        margin-top: .25rem;
        font-size: clamp(.95rem, 2vw, 1.2rem);
        line-height: 1.35;
        overflow-wrap: anywhere;
    }

    .dragonball-detail-description {
        margin-top: 1rem;
        padding: .9rem;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--facets);
        text-align: left;
    }

    .dragonball-detail-description h3 {
        margin: 0 0 .5rem;
        font-size: .9rem;
        text-align: center;
    }

    .dragonball-detail-description p {
        max-height: 12rem;
        margin: 0;
        overflow-y: auto;
        font-size: .88rem;
        line-height: 1.55;
    }

    .minecraft-detail-tags {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: .5rem;
        margin-bottom: 1rem;
    }

    .minecraft-detail-tag {
        padding: .4rem .75rem;
        border: 1px solid color-mix(in srgb, #69a83f 45%, var(--line));
        border-radius: 999px;
        background: color-mix(in srgb, #69a83f 15%, var(--surface));
        color: var(--ink);
        font-size: .8rem;
        line-height: 1.4;
    }

    .minecraft-detail-habitat {
        padding: .8rem;
        border: 1px solid color-mix(in srgb, #69a83f 40%, var(--line));
        border-radius: 14px;
        background: color-mix(in srgb, #69a83f 10%, var(--facets));
        text-align: center;
    }

    .minecraft-detail-habitat-label {
        display: block;
        color: var(--muted);
        font-size: .72rem;
        font-weight: 750;
        letter-spacing: .04em;
        text-transform: uppercase;
    }

    .minecraft-detail-habitat-value {
        display: block;
        margin-top: .2rem;
        font-size: 1rem;
        overflow-wrap: anywhere;
    }

    .minecraft-detail-description {
        margin-top: 1rem;
        padding: .9rem;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--facets);
        text-align: left;
    }

    .minecraft-detail-description h3 {
        margin: 0 0 .5rem;
        font-size: .9rem;
        text-align: center;
    }

    .minecraft-detail-description p {
        max-height: 12rem;
        margin: 0;
        overflow-y: auto;
        font-size: .88rem;
        line-height: 1.55;
    }

    .witcher-detail-tags,
    .witcher-detail-alias-list {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: .5rem;
    }

    .witcher-detail-tags {
        margin-bottom: 1rem;
    }

    .witcher-detail-tag {
        padding: .4rem .75rem;
        border: 1px solid color-mix(in srgb, #c79a43 45%, var(--line));
        border-radius: 999px;
        background: color-mix(in srgb, #c79a43 15%, var(--surface));
        color: var(--ink);
        font-size: .8rem;
        line-height: 1.4;
    }

    .witcher-detail-description,
    .witcher-detail-aliases {
        margin-top: 1rem;
        padding: .9rem;
        border: 1px solid var(--line);
        border-radius: 14px;
        background: var(--facets);
    }

    .witcher-detail-description {
        text-align: left;
    }

    .witcher-detail-description h3,
    .witcher-detail-aliases h3 {
        margin: 0 0 .5rem;
        font-size: .9rem;
        text-align: center;
    }

    .witcher-detail-description p {
        max-height: 12rem;
        margin: 0;
        overflow-y: auto;
        font-size: .88rem;
        line-height: 1.55;
    }

    .witcher-detail-aliases {
        text-align: center;
    }

    .witcher-detail-alias-list {
        gap: .4rem;
    }

    .witcher-detail-alias {
        padding: .3rem .6rem;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--surface);
        color: var(--muted);
        font-size: .78rem;
    }

    @media (max-width: 640px) {
        .biblioteca-detail {
            grid-template-columns: minmax(0, 1fr);
            gap: 1rem;
        }

        .biblioteca-detail-image img {
            width: min(100%, 280px);
        }
    }

    .chatbot-fab {
        position: fixed;
        bottom: 1.5rem;
        right: 1.5rem;
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: var(--violet);
        color: #fff;
        border: none;
        cursor: pointer;
        box-shadow: 0 8px 24px rgb(23 21 27 / 30%);
        display: grid;
        place-items: center;
        z-index: 50;
    }

    .chatbot-panel {
        position: fixed;
        bottom: 5rem;
        right: 1.5rem;
        width: 360px;
        max-width: calc(100vw - 2rem);
        height: 480px;
        max-height: calc(100vh - 7rem);
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 16px;
        box-shadow: 0 18px 40px rgb(23 21 27 / 25%);
        display: none;
        flex-direction: column;
        z-index: 50;
        overflow: hidden;
    }

    .chatbot-panel.is-open {
        display: flex;
    }

    .chatbot-header {
        padding: .85rem 1rem;
        background: var(--violet);
        color: #fff;
        font-weight: 800;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .chatbot-close {
        background: transparent;
        border: none;
        color: #fff;
        font-size: 1.25rem;
        cursor: pointer;
    }

    .chatbot-messages {
        flex: 1;
        overflow-y: auto;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: .6rem;
    }

    .chatbot-msg {
        max-width: 85%;
        padding: .6rem .8rem;
        border-radius: 12px;
        font-size: .9rem;
        line-height: 1.45;
        white-space: pre-wrap;
    }

    .chatbot-msg.user {
        align-self: flex-end;
        background: var(--violet);
        color: #fff;
    }

    .chatbot-msg.bot {
        align-self: flex-start;
        background: var(--facets);
        color: var(--ink);
    }

    .chatbot-input {
        display: flex;
        gap: .5rem;
        padding: .75rem;
        border-top: 1px solid var(--line);
    }

    .chatbot-input input {
        flex: 1;
        padding: .6rem .8rem;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--paper);
        color: var(--ink);
        font: inherit;
    }

    .chatbot-input button {
        padding: .6rem .9rem;
        border: none;
        border-radius: 10px;
        background: var(--violet);
        color: #fff;
        font-weight: 700;
        cursor: pointer;
    }

    .chatbot-options {
        display: flex;
        flex-wrap: wrap;
        gap: .4rem;
    }

    .chatbot-choice {
        padding: .4rem .7rem;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--surface);
        color: var(--ink);
        font: inherit;
        font-size: .85rem;
        cursor: pointer;
    }

    .chatbot-choice:disabled {
        opacity: .6;
        cursor: wait;
    }
@endsection

@section('content')
    <div class="shell biblioteca-page">
        <header class="biblioteca-heading">
            <p>INFEST Chile</p>
            <h1>Biblioteca</h1>
        </header>

        <div class="biblioteca-toolbar">
            <input type="search" id="biblioteca-search" class="biblioteca-search" placeholder="Buscar por nombre…" autocomplete="off" />
            <div class="biblioteca-types" id="biblioteca-types"></div>
            <div class="biblioteca-generations" id="biblioteca-generations"></div>
            <div class="biblioteca-poketypes" id="biblioteca-poketypes"></div>
            <div class="biblioteca-categories" id="biblioteca-categories"></div>
            <button type="button" id="biblioteca-view-toggle" class="biblioteca-view-toggle" aria-label="Cambiar vista" aria-pressed="false" title="Vista compacta/expandida">
                <svg class="icon-grid" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                <svg class="icon-list" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" hidden><rect x="3" y="3" width="18" height="7" rx="1"/><rect x="3" y="13" width="18" height="7" rx="1"/></svg>
            </button>
        </div>

        <p id="biblioteca-status" class="biblioteca-status">Cargando…</p>
        <div id="biblioteca-grid" class="biblioteca-grid"></div>
        <div id="biblioteca-sentinel" class="biblioteca-sentinel" aria-hidden="true">
            <span class="biblioteca-sentinel-loader" hidden></span>
        </div>
        <button id="chatbot-fab" class="chatbot-fab" aria-label="Abrir chat" aria-expanded="false">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </button>

        <div id="chatbot-panel" class="chatbot-panel" role="dialog" aria-label="Chat">
            <div class="chatbot-header">
                <span>Asistente Biblioteca</span>
                <button id="chatbot-close" class="chatbot-close" aria-label="Cerrar">×</button>
            </div>
            <div id="chatbot-messages" class="chatbot-messages" aria-live="polite"></div>
            <form id="chatbot-form" class="chatbot-input">
                <input id="chatbot-input" type="text" placeholder="Elige una colección para comenzar…" autocomplete="off" />
                <button type="submit">Enviar</button>
            </form>
        </div>
    </div>
@endsection

@push('scripts')
    <script>
        (function () {
            const grid = document.getElementById('biblioteca-grid');
            const status = document.getElementById('biblioteca-status');
            const search = document.getElementById('biblioteca-search');
            const typesEl = document.getElementById('biblioteca-types');
            const categoriesEl = document.getElementById('biblioteca-categories');
            const generationsEl = document.getElementById('biblioteca-generations');
            const pokeTypesEl = document.getElementById('biblioteca-poketypes');
            const loadMoreBtn = document.getElementById('biblioteca-loadmore');

            const PAGE_SIZE = 60;
            let allItems = [];
            let filtered = [];
            let shown = 0;
            let currentType = 'pokemon';
            let currentCategory = 'all';
            let currentGeneration = 'all';
            let currentPokeType = 'all';

            const sentinel = document.getElementById('biblioteca-sentinel');
            const sentinelLoader = sentinel.querySelector('.biblioteca-sentinel-loader');
            let observer = null;

            function setupInfiniteScroll() {
                if (observer) observer.disconnect();
                observer = new IntersectionObserver((entries) => {
                    const entry = entries[0];
                    if (entry.isIntersecting && shown < filtered.length) {
                        sentinelLoader.hidden = false;
                        renderMore();
                        sentinelLoader.hidden = true;
                    }
                }, { rootMargin: '200px', threshold: 0.1 });
                observer.observe(sentinel);
            }

            const types = [
                { value: 'pokemon', label: 'Pokémon' },
                { value: 'dragonball', label: 'Dragon Ball' },
                { value: 'minecraft', label: 'Minecraft' },
                { value: 'witcher3', label: 'The Witcher 3' },
            ];

            function renderTypes() {
                typesEl.innerHTML = types.map(t => `
                    <button type="button" class="biblioteca-type ${t.value === currentType ? 'is-active' : ''}"
                        data-type="${t.value}">${t.label}</button>
                `).join('');
                typesEl.querySelectorAll('.biblioteca-type').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const v = btn.dataset.type;
                        const t = types.find(x => x.value === v);
                        if (!t) return;
                        currentType = v;
                        renderTypes();
                        loadCurrent();
                    });
                });
            }

            function idFromUrl(url) {
                const m = url.match(/\/pokemon\/(\d+)\/?$/);
                return m ? m[1] : null;
            }

            const POKEMON_TYPES = ['normal','fighting','flying','poison','ground','rock','bug','ghost','steel','fire','water','grass','electric','psychic','ice','dragon','dark','fairy'];

            function pokemonGeneration(id) {
                const n = Number(id);
                if (n <= 151) return 'Gen 1';
                if (n <= 251) return 'Gen 2';
                if (n <= 386) return 'Gen 3';
                if (n <= 493) return 'Gen 4';
                if (n <= 649) return 'Gen 5';
                if (n <= 721) return 'Gen 6';
                if (n <= 809) return 'Gen 7';
                if (n <= 905) return 'Gen 8';
                if (n <= 1025) return 'Gen 9';
                return 'Otra';
            }

            async function loadPokemon() {
                status.textContent = 'Cargando Pokémon…';
                grid.innerHTML = '';
                allItems = [];
                try {
                    const [listRes, ...typeRes] = await Promise.all([
                        fetch('https://pokeapi.co/api/v2/pokemon?limit=10000'),
                        ...POKEMON_TYPES.map(t => fetch(`https://pokeapi.co/api/v2/type/${t}`)),
                    ]);
                    if (!listRes.ok) throw new Error('No se pudo consultar la API de Pokémon');
                    const data = await listRes.json();
                    const typeMap = {};
                    const typeData = await Promise.all(typeRes.map(r => r.ok ? r.json() : null));
                    typeData.forEach((d, i) => {
                        if (!d) return;
                        (d.pokemon || []).forEach(p => {
                            const name = p.pokemon.name;
                            if (!typeMap[name]) typeMap[name] = [];
                            typeMap[name].push(POKEMON_TYPES[i]);
                        });
                    });

                    allItems = (data.results || []).map(r => {
                        const id = idFromUrl(r.url);
                        return {
                            id,
                            name: r.name,
                            image: id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png` : null,
                            category: null,
                            generation: id ? pokemonGeneration(id) : null,
                            pokeTypes: typeMap[r.name] || [],
                            raw: { id, name: r.name, url: r.url },
                        };
                    }).filter(x => x.id && x.image);
                    applyFilter();
                } catch (e) {
                    status.textContent = 'Error al cargar: ' + (e.message || e);
                }
            }

            async function loadDragonBall() {
                status.textContent = 'Cargando Dragon Ball…';
                grid.innerHTML = '';
                allItems = [];
                try {
                    const res = await fetch('https://dragonball-api.com/api/characters?limit=100');
                    if (!res.ok) throw new Error('No se pudo consultar la API de Dragon Ball');
                    const data = await res.json();
                    allItems = (data.items || []).map(c => ({
                        id: c.id,
                        name: c.name,
                        image: c.image,
                        category: c.race || 'Otro',
                        raw: c,
                    })).filter(x => x.image);
                    applyFilter();
                } catch (e) {
                    status.textContent = 'Error al cargar: ' + (e.message || e);
                }
            }

            async function loadMinecraft() {
                status.textContent = 'Cargando Minecraft…';
                grid.innerHTML = '';
                allItems = [];
                try {
                    const res = await fetch('https://api.mc-craft.com/mobs/en');
                    if (!res.ok) throw new Error('No se pudo consultar la API de Minecraft');
                    const data = await res.json();
                    const failingSlugs = new Set([
                        'camel_husk_jockey', 'zombie_horseman', 'zombie_nautilus_jockey',
                        'skeleton_horseman', 'chicken_jockey', 'spider_jockey',
                        'cave_spider_jockey', 'hoglin_jockey', 'strider_jockey',
                        'strider_tower', 'ravager_with_pillager', 'ravager_with_vindicator',
                        'ravager_with_evoker', 'player', 'elder_guardian_ghost',
                    ]);
                    allItems = (data.mobs || [])
                        .map(m => {
                            const slug = String(m.id ?? m.name ?? '').replace(/^minecraft:/, '').trim().toLowerCase().replace(/\s+/g, '_');
                            return { m, slug };
                        })
                        .filter(({ slug }) => !failingSlugs.has(slug))
                        .map(({ m, slug }) => ({
                            id: m.id,
                            name: m.name,
                            image: `https://mc-api.bisai.dev/v1/mobs/${slug}/image.png`,
                            category: m.category || m.type || 'Otro',
                            raw: m,
                        }))
                        .filter(x => x.image);
                    applyFilter();
                } catch (e) {
                    status.textContent = 'Error al cargar: ' + (e.message || e);
                }
            }

            async function loadWitcher3() {
                status.textContent = 'Cargando The Witcher 3…';
                grid.innerHTML = '';
                allItems = [];
                try {
                    const res = await fetch('/api/witcher3');
                    if (!res.ok) throw new Error('No se pudo consultar la API de The Witcher 3');
                    const data = await res.json();
                    allItems = (Array.isArray(data) ? data : []).map(c => ({
                        id: c.id,
                        name: c.name,
                        image: c.imageUrl,
                        category: c.category || 'Otro',
                        raw: c,
                    })).filter(x => x.image);
                    applyFilter();
                } catch (e) {
                    status.textContent = 'Error al cargar: ' + (e.message || e);
                }
            }

            function renderCategories() {
                const cats = ['Todos'].concat([...new Set(allItems.map(x => x.category).filter(Boolean))].sort());
                if (cats.length <= 1 || allItems.every(x => x.category === null)) {
                    categoriesEl.innerHTML = '';
                    return;
                }
                categoriesEl.innerHTML = cats.map(c => `
                    <button type="button" class="biblioteca-category ${c === (currentCategory === 'all' ? 'Todos' : currentCategory) ? 'is-active' : ''}"
                        data-cat="${c}">${c}</button>
                `).join('');
                categoriesEl.querySelectorAll('.biblioteca-category').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const v = btn.dataset.cat;
                        currentCategory = (v === 'Todos') ? 'all' : v;
                        renderCategories();
                        applyFilter();
                    });
                });
            }

            function renderGenerations() {
                if (currentType !== 'pokemon') { generationsEl.innerHTML = ''; return; }
                const gens = ['Todos'].concat([...new Set(allItems.map(x => x.generation).filter(Boolean))].sort());
                if (gens.length <= 1) { generationsEl.innerHTML = ''; return; }
                generationsEl.innerHTML = gens.map(g => `
                    <button type="button" class="biblioteca-generation ${g === (currentGeneration === 'all' ? 'Todos' : currentGeneration) ? 'is-active' : ''}"
                        data-gen="${g}">${g}</button>
                `).join('');
                generationsEl.querySelectorAll('.biblioteca-generation').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const v = btn.dataset.gen;
                        currentGeneration = (v === 'Todos') ? 'all' : v;
                        renderGenerations();
                        applyFilter();
                    });
                });
            }

            function renderPokeTypes() {
                if (currentType !== 'pokemon') { pokeTypesEl.innerHTML = ''; return; }
                const pts = ['Todos'].concat([...new Set(allItems.flatMap(x => x.pokeTypes || []))].sort());
                if (pts.length <= 1) { pokeTypesEl.innerHTML = ''; return; }
                pokeTypesEl.innerHTML = pts.map(t => `
                    <button type="button" class="biblioteca-poketype ${t === (currentPokeType === 'all' ? 'Todos' : currentPokeType) ? 'is-active' : ''}"
                        data-pt="${t}">${t}</button>
                `).join('');
                pokeTypesEl.querySelectorAll('.biblioteca-poketype').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const v = btn.dataset.pt;
                        currentPokeType = (v === 'Todos') ? 'all' : v;
                        renderPokeTypes();
                        applyFilter();
                    });
                });
            }

            function applyFilter() {
                renderCategories();
                renderGenerations();
                renderPokeTypes();
                const q = (search.value || '').trim().toLowerCase();
                filtered = allItems.filter(x => {
                    if (currentCategory !== 'all' && x.category !== currentCategory) return false;
                    if (currentGeneration !== 'all' && x.generation !== currentGeneration) return false;
                    if (currentPokeType !== 'all' && !(x.pokeTypes || []).includes(currentPokeType)) return false;
                    if (q && !String(x.name).toLowerCase().includes(q)) return false;
                    return true;
                });
                grid.innerHTML = '';
                shown = 0;
                if (filtered.length === 0) {
                    status.textContent = 'Sin resultados.';
                    sentinelLoader.hidden = true;
                    return;
                }
                status.textContent = `${filtered.length} resultados`;
                renderMore();
                setupInfiniteScroll();
            }

            function displayId(item) {
                const id = String(item.id ?? '');
                const stripped = id.replace(/^(pokemon|dragonball|minecraft|witcher3|harrypotter|starwars)[\-:]/i, '');
                if (/^\d+$/.test(stripped)) return '#' + stripped.padStart(4, '0');
                return '#' + (stripped || item.name);
            }

            function renderMore() {
                const slice = filtered.slice(shown, shown + PAGE_SIZE);
                slice.forEach(item => {
                    const card = document.createElement('div');
                    card.className = 'biblioteca-card';
                    card.innerHTML = `
                        <div class="biblioteca-card-image">
                            <img src="${item.image || ''}" alt="${item.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='/images/cards/dragon-astral.webp';" />
                        </div>
                        <div class="biblioteca-card-body">
                            <div class="biblioteca-card-number">${displayId(item)}</div>
                            <p class="biblioteca-card-name">${item.name}</p>
                        </div>
                    `;
                    card.addEventListener('click', () => showDetail(item));
                    grid.appendChild(card);
                });
                shown += slice.length;
            }

            async function showDetail(item) {
                const raw = item.raw || {};
                const detailImage = currentType === 'pokemon' && item.id
                    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${item.id}.png`
                    : item.image || '';
                let html = `<div class="biblioteca-detail">
                    <div class="biblioteca-detail-image"><img src="${detailImage}" alt="${item.name}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='/images/cards/dragon-astral.webp';" /></div>
                    <div class="biblioteca-detail-copy">`;
                if (currentType === 'pokemon') {
                    try {
                        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${item.id}`);
                        if (res.ok) {
                            const d = await res.json();
                            const typeNames = {
                                normal: 'normal',
                                fighting: 'lucha',
                                flying: 'volador',
                                poison: 'veneno',
                                ground: 'tierra',
                                rock: 'roca',
                                bug: 'bicho',
                                ghost: 'fantasma',
                                steel: 'acero',
                                fire: 'fuego',
                                water: 'agua',
                                grass: 'planta',
                                electric: 'eléctrico',
                                psychic: 'psíquico',
                                ice: 'hielo',
                                dragon: 'dragón',
                                dark: 'siniestro',
                                fairy: 'hada',
                            };
                            const typeColors = {
                                normal: '#a8a77a',
                                fighting: '#c22e28',
                                flying: '#a98ff3',
                                poison: '#a33ea1',
                                ground: '#e2bf65',
                                rock: '#b6a136',
                                bug: '#a6b91a',
                                ghost: '#735797',
                                steel: '#b7b7ce',
                                fire: '#ee8130',
                                water: '#6390f0',
                                grass: '#7ac74c',
                                electric: '#f7d02c',
                                psychic: '#f95587',
                                ice: '#96d9d6',
                                dragon: '#6f35fc',
                                dark: '#705746',
                                fairy: '#d685ad',
                            };
                            const types = (d.types || []).map(({ type }) => {
                                const color = typeColors[type.name] || '#5c36a5';
                                const label = typeNames[type.name] || type.name;
                                return `<span class="pokemon-type-tag" style="--pokemon-type-color:${color}">${label}</span>`;
                            }).join('');
                            const abilities = (d.abilities || []).map(a => a.ability.name).join(', ');
                            const statNames = {
                                hp: 'PS',
                                attack: 'Ataque',
                                defense: 'Defensa',
                                'special-attack': 'Ataque especial',
                                'special-defense': 'Defensa especial',
                                speed: 'Velocidad',
                            };
                            const stats = (d.stats || []).map(({ stat, base_stat: baseStat }) => {
                                const label = statNames[stat.name] || stat.name;
                                const value = Number(baseStat) || 0;
                                const barValue = Math.min(Math.max(value, 0), 255);
                                return `<div class="pokemon-detail-stat">
                                    <span class="pokemon-detail-stat-label">${label}</span>
                                    <progress max="255" value="${barValue}" aria-label="${label}"></progress>
                                    <span class="pokemon-detail-stat-value">${value}</span>
                                </div>`;
                            }).join('');
                            let desc = '';
                            try {
                                const sp = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${item.id}`);
                                if (sp.ok) {
                                    const sd = await sp.json();
                                    const entry = (sd.flavor_text_entries || []).find(e => e.language.name === 'es') || (sd.flavor_text_entries || []).find(e => e.language.name === 'en');
                                    if (entry) desc = entry.flavor_text.replace(/\f/g, ' ').replace(/\s+/g, ' ').trim();
                                }
                            } catch {}
                            html += `<div class="pokemon-detail-types" aria-label="Tipos">${types || '—'}</div>
                                <p><strong>Habilidades:</strong> ${abilities || '—'}</p>
                                <div class="pokemon-detail-measures">
                                    <div class="pokemon-detail-measure">
                                        <span class="pokemon-detail-measure-label">Altura</span>
                                        <strong>${d.height / 10} m</strong>
                                    </div>
                                    <div class="pokemon-detail-measure">
                                        <span class="pokemon-detail-measure-label">Peso</span>
                                        <strong>${d.weight / 10} kg</strong>
                                    </div>
                                </div>
                                <div class="pokemon-detail-stats">
                                    <div class="pokemon-detail-stats-heading">
                                        <strong>Estadísticas base</strong>
                                        <span class="pokemon-detail-stats-scale">Escala 0–255</span>
                                    </div>
                                    ${stats}
                                </div>
                                ${desc ? `<p class="pokemon-detail-description">${desc}</p>` : ''}`;
                        }
                    } catch {}
                } else if (currentType === 'dragonball') {
                    html += `<div class="dragonball-detail-tags">
                            <span class="dragonball-detail-tag"><strong>Raza:</strong> ${raw.race || '—'}</span>
                            <span class="dragonball-detail-tag"><strong>Afiliación:</strong> ${raw.affiliation || '—'}</span>
                        </div>
                        <div class="dragonball-detail-stats">
                            <div class="dragonball-detail-stat">
                                <span class="dragonball-detail-stat-label">Ki</span>
                                <strong class="dragonball-detail-stat-value">${raw.ki || '—'}</strong>
                            </div>
                            <div class="dragonball-detail-stat">
                                <span class="dragonball-detail-stat-label">Ki máximo</span>
                                <strong class="dragonball-detail-stat-value">${raw.maxKi || '—'}</strong>
                            </div>
                        </div>
                        ${raw.description ? `<section class="dragonball-detail-description">
                            <h3>Acerca del personaje</h3>
                            <p>${raw.description}</p>
                        </section>` : ''}`;
                } else if (currentType === 'minecraft') {
                    const minecraftTags = [
                        raw.category ? `<span class="minecraft-detail-tag"><strong>Categoría:</strong> ${raw.category}</span>` : '',
                        raw.type ? `<span class="minecraft-detail-tag"><strong>Tipo:</strong> ${raw.type}</span>` : '',
                    ].filter(Boolean).join('');
                    html += `${minecraftTags ? `<div class="minecraft-detail-tags">${minecraftTags}</div>` : ''}
                        ${raw.biome ? `<div class="minecraft-detail-habitat">
                            <span class="minecraft-detail-habitat-label">Hábitat</span>
                            <strong class="minecraft-detail-habitat-value">${raw.biome}</strong>
                        </div>` : ''}
                        ${raw.description ? `<section class="minecraft-detail-description">
                            <h3>Descripción</h3>
                            <p>${raw.description}</p>
                        </section>` : ''}`;
                } else if (currentType === 'witcher3') {
                    const attributes = raw.attributes || {};
                    const categoryNames = {
                        witcher: 'Brujo',
                        main_character: 'Personaje principal',
                        sorceress: 'Hechicera',
                        antagonist: 'Antagonista',
                        noble: 'Noble',
                        monster: 'Monstruo',
                        secondary_character: 'Personaje secundario',
                        soldier: 'Soldado',
                        merchant: 'Comerciante',
                    };
                    const contentPackNames = {
                        base_game: 'Juego base',
                        hearts_of_stone: 'Hearts of Stone',
                        blood_and_wine: 'Blood and Wine',
                    };
                    const categoryName = categoryNames[raw.category] || raw.category;
                    const contentPackName = contentPackNames[attributes.content_pack] || attributes.content_pack;
                    const witcherTags = [
                        categoryName ? `<span class="witcher-detail-tag"><strong>Rol:</strong> ${categoryName}</span>` : '',
                        attributes.race ? `<span class="witcher-detail-tag"><strong>Raza:</strong> ${attributes.race}</span>` : '',
                        attributes.affiliation ? `<span class="witcher-detail-tag"><strong>Afiliación:</strong> ${attributes.affiliation}</span>` : '',
                        contentPackName ? `<span class="witcher-detail-tag"><strong>Contenido:</strong> ${contentPackName}</span>` : '',
                    ].filter(Boolean).join('');
                    const aliases = Array.isArray(attributes.aliases) ? attributes.aliases : [];
                    html += `${witcherTags ? `<div class="witcher-detail-tags">${witcherTags}</div>` : ''}
                        ${raw.description ? `<section class="witcher-detail-description">
                            <h3>Perfil</h3>
                            <p>${raw.description}</p>
                        </section>` : ''}
                        ${aliases.length ? `<section class="witcher-detail-aliases">
                            <h3>También conocido como</h3>
                            <div class="witcher-detail-alias-list">
                                ${aliases.map(alias => `<span class="witcher-detail-alias">${alias}</span>`).join('')}
                            </div>
                        </section>` : ''}`;
                }
                html += '</div></div>';
                window.Swal.fire({
                    title: `${item.name}`,
                    html,
                    background: '#18181b',
                    color: '#f4f4f5',
                    width: '900px',
                    confirmButtonText: 'Cerrar',
                });
            }

            function loadCurrent() {
                currentCategory = 'all';
                currentGeneration = 'all';
                currentPokeType = 'all';
                grid.classList.toggle('is-compact', currentType === 'dragonball');
                if (currentType === 'pokemon') return loadPokemon();
                if (currentType === 'dragonball') return loadDragonBall();
                if (currentType === 'minecraft') return loadMinecraft();
                if (currentType === 'witcher3') return loadWitcher3();
            }

            function normalizeName(value) {
                return String(value || '')
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .trim()
                    .toLowerCase()
                    .replace(/[^a-z0-9\s]/g, ' ')
                    .replace(/\s+/g, ' ');
            }

            async function selectCollection(type) {
                if (!types.some(collection => collection.value === type)) {
                    throw new Error('Colección no disponible.');
                }

                currentType = type;
                renderTypes();
                await loadCurrent();
                return allItems;
            }

            function findCharacter(query) {
                const normalizedQuery = normalizeName(query);
                if (!normalizedQuery) return null;

                const exactMatch = allItems.find(item => {
                    const aliases = item.raw?.attributes?.aliases || [];
                    return [item.name, ...aliases].some(name => normalizeName(name) === normalizedQuery);
                });
                if (exactMatch) return exactMatch;
                if (normalizedQuery.length < 3) return null;

                return allItems.find(item => normalizeName(item.name).startsWith(`${normalizedQuery} `)) || null;
            }

            function editDistance(first, second) {
                let previousRow = Array.from({ length: second.length + 1 }, (_, index) => index);

                for (let firstIndex = 1; firstIndex <= first.length; firstIndex += 1) {
                    const currentRow = [firstIndex];

                    for (let secondIndex = 1; secondIndex <= second.length; secondIndex += 1) {
                        const substitutionCost = first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1;
                        currentRow[secondIndex] = Math.min(
                            currentRow[secondIndex - 1] + 1,
                            previousRow[secondIndex] + 1,
                            previousRow[secondIndex - 1] + substitutionCost
                        );
                    }

                    previousRow = currentRow;
                }

                return previousRow[second.length];
            }

            function findSimilarCharacters(query) {
                const normalizedQuery = normalizeName(query);
                if (normalizedQuery.length < 3) return [];

                return allItems
                    .map(item => {
                        const aliases = item.raw?.attributes?.aliases || [];
                        const names = [item.name, ...aliases]
                            .flatMap(name => {
                                const normalizedName = normalizeName(name);
                                return [normalizedName, ...normalizedName.split(/\s+/)];
                            })
                            .filter(name => name.length >= 3);
                        const similarities = names.map(name => {
                            const distance = editDistance(normalizedQuery, name);
                            return 1 - distance / Math.max(normalizedQuery.length, name.length);
                        });
                        const similarity = similarities.length ? Math.max(...similarities) : 0;

                        return { item, similarity };
                    })
                    .filter(result => result.similarity >= 0.4)
                    .sort((first, second) => second.similarity - first.similarity)
                    .slice(0, 3)
                    .map(result => result.item);
            }

            renderTypes();
            loadCurrent();

            // View toggle (compact/expanded)
            const viewToggle = document.getElementById('biblioteca-view-toggle');
            const savedView = localStorage.getItem('biblioteca-view') || 'compact';
            grid.classList.toggle('is-expanded', savedView === 'expanded');
            grid.classList.toggle('is-compact', savedView === 'compact');
            viewToggle.setAttribute('aria-pressed', savedView === 'expanded');

            viewToggle.addEventListener('click', () => {
                const isExpanded = grid.classList.toggle('is-expanded');
                grid.classList.toggle('is-compact', !isExpanded);
                localStorage.setItem('biblioteca-view', isExpanded ? 'expanded' : 'compact');
                viewToggle.setAttribute('aria-pressed', isExpanded);
            });

            search.addEventListener('input', () => applyFilter());

            window.biblioteca = {
                get items() { return allItems; },
                showDetail,
                selectCollection,
                findCharacter,
                findSimilarCharacters,
            };
        })();
    </script>
    <script>
        (function () {
            const fab = document.getElementById('chatbot-fab');
            const panel = document.getElementById('chatbot-panel');
            const closeBtn = document.getElementById('chatbot-close');
            const form = document.getElementById('chatbot-form');
            const input = document.getElementById('chatbot-input');
            const messages = document.getElementById('chatbot-messages');

            const collections = [
                { type: 'pokemon', label: 'Pokemon', title: 'Pokémon' },
                { type: 'dragonball', label: 'Dragon Ball', title: 'Dragon Ball' },
                { type: 'minecraft', label: 'Minecraft', title: 'Minecraft' },
                { type: 'witcher3', label: 'Witcher', title: 'Witcher 3' },
            ];
            let conversationState = 'choose_collection';
            let pendingCharacter = null;
            let selectedCollection = null;

            function addMsg(text, role) {
                const div = document.createElement('div');
                div.className = 'chatbot-msg ' + role;
                div.textContent = text;
                messages.appendChild(div);
                messages.scrollTop = messages.scrollHeight;
            }

            function addChoices(options) {
                const wrap = document.createElement('div');
                wrap.className = 'chatbot-msg bot chatbot-options';

                options.forEach(option => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'chatbot-choice';
                    button.textContent = option.label;
                    button.addEventListener('click', async () => {
                        wrap.querySelectorAll('button').forEach(choice => {
                            choice.disabled = true;
                        });
                        await option.onSelect();
                    });
                    wrap.appendChild(button);
                });

                messages.appendChild(wrap);
                messages.scrollTop = messages.scrollHeight;
            }

            function addMenu() {
                addMsg('¿Sobre qué colección quieres saber?', 'bot');
                addChoices(collections.map(collection => ({
                    label: collection.label,
                    onSelect: () => selectCollection(collection.type),
                })));
            }

            async function selectCollection(type) {
                const collection = collections.find(option => option.type === type);
                if (!collection) {
                    addMsg('No reconozco esa colección. Elige una de las opciones disponibles.', 'bot');
                    conversationState = 'choose_collection';
                    addMenu();
                    return;
                }

                selectedCollection = collection;
                addMsg(collection.label, 'user');
                conversationState = 'loading_collection';
                input.disabled = true;
                addMsg(`Cargando la colección ${collection.title}…`, 'bot');

                try {
                    const items = await window.biblioteca.selectCollection(type);
                    if (!items.length) {
                        throw new Error('La colección no contiene elementos.');
                    }
                    conversationState = 'choose_action';
                    showCollectionActions();
                } catch (error) {
                    conversationState = 'choose_collection';
                    addMsg(`No pude cargar la colección ${collection.title}. Inténtalo nuevamente.`, 'bot');
                    addMenu();
                } finally {
                    input.disabled = false;
                }
            }

            function showCollectionActions() {
                addMsg(`${selectedCollection.title} — ¿qué quieres hacer?`, 'bot');
                addChoices([
                    {
                        label: 'Búsqueda de un personaje',
                        onSelect: () => {
                            addMsg('Búsqueda de un personaje', 'user');
                            conversationState = 'search_character';
                            input.placeholder = 'Escribe el nombre que buscas…';
                            addMsg('Perfecto, escribe el nombre del personaje que buscas.', 'bot');
                            input.focus();
                        },
                    },
                    {
                        label: 'Personaje aleatorio',
                        onSelect: () => {
                            addMsg('Personaje aleatorio', 'user');
                            const items = window.biblioteca.items;
                            const character = items[Math.floor(Math.random() * items.length)];
                            if (character) {
                                confirmCharacter(character);
                            } else {
                                addMsg('No hay personajes disponibles en este momento.', 'bot');
                            }
                        },
                    },
                    {
                        label: 'Volver atrás',
                        onSelect: () => {
                            addMsg('Volver atrás', 'user');
                            selectedCollection = null;
                            conversationState = 'choose_collection';
                            input.value = '';
                            input.placeholder = 'Elige una colección para comenzar…';
                            addMenu();
                        },
                    },
                ]);
            }

            async function confirmCharacter(character) {
                pendingCharacter = character;
                conversationState = 'loading_description';
                input.disabled = true;
                addMsg('Estoy preparando una breve descripción del personaje…', 'bot');

                try {
                    const response = await fetch('/api/chat', {
                        method: 'POST',
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            message: character.name,
                            collection: selectedCollection ? selectedCollection.type : null,
                        }),
                    });
                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.error || data.message || 'No se pudo consultar Gemini.');
                    }

                    const reply = typeof data.reply === 'string' ? data.reply.trim() : '';
                    if (!reply) {
                        throw new Error('Gemini no devolvió una descripción.');
                    }

                    addMsg(reply, 'bot');
                } catch (error) {
                    console.error('No se pudo obtener la descripción del personaje desde Gemini.', error);
                    const fallbackDescription = typeof character.raw?.description === 'string'
                        ? character.raw.description.trim()
                        : '';

                    addMsg(
                        `Encontré a ${character.name}.${fallbackDescription ? ` ${fallbackDescription}` : ''} ¿Quieres ver más de este personaje?`,
                        'bot'
                    );
                } finally {
                    conversationState = 'confirm_character';
                    input.disabled = false;
                    addChoices([
                        { label: 'Sí', onSelect: confirmViewing },
                        { label: 'No', onSelect: declineViewing },
                    ]);
                }
            }

            function showPendingCharacterDetail() {
                const character = pendingCharacter;
                if (!character) return;

                pendingCharacter = null;
                conversationState = 'choose_collection';
                messages.replaceChildren();
                input.value = '';
                input.placeholder = 'Elige una colección para comenzar…';
                input.disabled = false;
                greeted = false;
                panel.classList.remove('is-open');
                fab.setAttribute('aria-expanded', 'false');
                window.biblioteca.showDetail(character);
            }

            function confirmViewing() {
                addMsg('Sí', 'user');
                showPendingCharacterDetail();
            }

            function declineViewing() {
                addMsg('No', 'user');
                pendingCharacter = null;
                conversationState = 'choose_action';
                addMsg('De acuerdo. ¿Qué quieres hacer ahora?', 'bot');
                showCollectionActions();
            }

            function greet() {
                addMsg('Hola, soy el Asistente de Infest Chile. Vengo a ayudarte con la interacción con la biblioteca. ¿En qué área nos concentramos?', 'bot');
                addMenu();
            }

            let greeted = false;

            fab.addEventListener('click', () => {
                panel.classList.add('is-open');
                fab.setAttribute('aria-expanded', 'true');
                if (!greeted) {
                    greeted = true;
                    greet();
                }
            });
            closeBtn.addEventListener('click', () => {
                panel.classList.remove('is-open');
                fab.setAttribute('aria-expanded', 'false');
            });

            form.addEventListener('submit', event => {
                event.preventDefault();
                const msg = input.value.trim();
                if (!msg) return;

                input.value = '';

                if (conversationState === 'search_character') {
                    addMsg(msg, 'user');
                    const character = window.biblioteca.findCharacter(msg);
                    if (character) {
                        confirmCharacter(character);
                    } else {
                        const suggestions = window.biblioteca.findSimilarCharacters(msg);
                        if (suggestions.length) {
                            addMsg(`No encontré "${msg}" exactamente en ${selectedCollection.title}. ¿Buscabas alguno de estos elementos?`, 'bot');
                            addChoices(suggestions.map(suggestion => ({
                                label: suggestion.name,
                                onSelect: () => {
                                    addMsg(suggestion.name, 'user');
                                    confirmCharacter(suggestion);
                                },
                            })));
                            addMsg('Si ninguna de estas se acerca a lo que buscas, por favor escribe nuevamente el nombre.', 'bot');
                        } else {
                            addMsg(`No encontré "${msg}" en ${selectedCollection.title}. Intenta con otro nombre.`, 'bot');
                        }
                    }
                    return;
                }

                if (conversationState === 'confirm_character') {
                    const normalizedAnswer = msg
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .trim()
                        .toLowerCase();
                    addMsg(msg, 'user');

                    if (/^(si\b|yes\b|ok\b|claro\b|dale\b)/.test(normalizedAnswer)) {
                        showPendingCharacterDetail();
                    } else if (/^(no\b|n\b)/.test(normalizedAnswer)) {
                        pendingCharacter = null;
                        conversationState = 'choose_action';
                        addMsg('De acuerdo. ¿Qué quieres hacer ahora?', 'bot');
                        showCollectionActions();
                    } else {
                        addMsg('Por favor, responde Sí o No.', 'bot');
                    }
                    return;
                }

                addMsg(msg, 'user');

                if (conversationState === 'choose_collection') {
                    addMsg('Selecciona una de las opciones disponibles para continuar.', 'bot');
                    addMenu();
                    return;
                }

                if (conversationState === 'choose_action') {
                    addMsg('Selecciona una de las opciones disponibles para continuar.', 'bot');
                    showCollectionActions();
                    return;
                }

                addMsg('Selecciona una de las opciones disponibles para continuar.', 'bot');
            });
        })();
    </script>
@endpush