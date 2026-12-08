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

    .biblioteca-types {
        display: flex;
        flex-wrap: wrap;
        gap: .5rem;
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
        </div>

        <p id="biblioteca-status" class="biblioteca-status">Cargando…</p>
        <div id="biblioteca-grid" class="biblioteca-grid"></div>
        <button id="biblioteca-loadmore" class="biblioteca-loadmore" hidden>Cargar más</button>
    </div>
@endsection

@push('scripts')
    <script>
        (function () {
            const grid = document.getElementById('biblioteca-grid');
            const status = document.getElementById('biblioteca-status');
            const search = document.getElementById('biblioteca-search');
            const typesEl = document.getElementById('biblioteca-types');
            const loadMoreBtn = document.getElementById('biblioteca-loadmore');

            const PAGE_SIZE = 60;
            let allItems = [];
            let filtered = [];
            let shown = 0;
            let currentType = 'pokemon';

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

            async function loadPokemon() {
                status.textContent = 'Cargando Pokémon…';
                grid.innerHTML = '';
                allItems = [];
                try {
                    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=10000');
                    if (!res.ok) throw new Error('No se pudo consultar la API de Pokémon');
                    const data = await res.json();
                    allItems = (data.results || []).map(r => {
                        const id = idFromUrl(r.url);
                        return {
                            id,
                            name: r.name,
                            image: id ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png` : null,
                            raw: { id, name: r.name, url: r.url },
                        };
                    }).filter(x => x.id);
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
                        raw: c,
                    }));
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
                            raw: m,
                        }));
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
                        raw: c,
                    }));
                    applyFilter();
                } catch (e) {
                    status.textContent = 'Error al cargar: ' + (e.message || e);
                }
            }

            function applyFilter() {
                const q = (search.value || '').trim().toLowerCase();
                filtered = q ? allItems.filter(x => String(x.name).toLowerCase().includes(q)) : allItems;
                grid.innerHTML = '';
                shown = 0;
                if (filtered.length === 0) {
                    status.textContent = 'Sin resultados.';
                    loadMoreBtn.hidden = true;
                    return;
                }
                status.textContent = `${filtered.length} resultados`;
                renderMore();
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
                            <img src="${item.image || ''}" alt="${item.name}" loading="lazy" onerror="this.onerror=null;this.src='/images/cards/dragon-astral.webp';" />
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
                loadMoreBtn.hidden = shown >= filtered.length;
            }

            async function showDetail(item) {
                const raw = item.raw || {};
                let html = `<div style="text-align:left"><img src="${item.image || ''}" alt="${item.name}" style="width:120px;height:120px;object-fit:contain;margin:0 auto 1rem;display:block" onerror="this.onerror=null;this.src='/images/cards/dragon-astral.webp';" />`;
                if (currentType === 'pokemon') {
                    try {
                        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${item.id}`);
                        if (res.ok) {
                            const d = await res.json();
                            const types = (d.types || []).map(t => t.type.name).join(', ');
                            const abilities = (d.abilities || []).map(a => a.ability.name).join(', ');
                            const stats = (d.stats || []).map(s => `${s.stat.name}: ${s.base_stat}`).join(' · ');
                            let desc = '';
                            try {
                                const sp = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${item.id}`);
                                if (sp.ok) {
                                    const sd = await sp.json();
                                    const entry = (sd.flavor_text_entries || []).find(e => e.language.name === 'es') || (sd.flavor_text_entries || []).find(e => e.language.name === 'en');
                                    if (entry) desc = entry.flavor_text.replace(/\f/g, ' ').replace(/\s+/g, ' ').trim();
                                }
                            } catch {}
                            html += `<p><strong>Tipos:</strong> ${types || '—'}</p>
                                <p><strong>Habilidad:</strong> ${abilities || '—'}</p>
                                <p><strong>Altura:</strong> ${d.height / 10} m · <strong>Peso:</strong> ${d.weight / 10} kg</p>
                                <p style="font-size:.85rem;color:#b8b2c2">${stats}</p>
                                ${desc ? `<p style="margin-top:.75rem;font-size:.9rem">${desc}</p>` : ''}`;
                        }
                    } catch {}
                } else if (currentType === 'dragonball') {
                    html += `<p><strong>Raza:</strong> ${raw.race || '—'}</p>
                        <p><strong>Afiliación:</strong> ${raw.affiliation || '—'}</p>
                        <p><strong>Ki:</strong> ${raw.ki || '—'} · <strong>Max Ki:</strong> ${raw.maxKi || '—'}</p>
                        ${raw.description ? `<p style="margin-top:.75rem;font-size:.9rem">${raw.description}</p>` : ''}`;
                } else if (currentType === 'minecraft') {
                    html += `<p><strong>Categoría:</strong> ${raw.category || '—'}</p>
                        <p><strong>Tipo:</strong> ${raw.type || '—'}</p>
                        <p><strong>Bioma:</strong> ${raw.biome || '—'}</p>
                        ${raw.description ? `<p style="margin-top:.75rem;font-size:.9rem">${raw.description}</p>` : ''}`;
                } else if (currentType === 'witcher3') {
                    html += `<p><strong>Categoría:</strong> ${raw.category || '—'}</p>
                        ${raw.attributes ? `<p><strong>Casa/Raza:</strong> ${raw.attributes.race || '—'}</p>` : ''}
                        ${raw.attributes && raw.attributes.affiliation ? `<p><strong>Afiliación:</strong> ${raw.attributes.affiliation}</p>` : ''}
                        ${raw.description ? `<p style="margin-top:.75rem;font-size:.9rem">${raw.description}</p>` : ''}`;
                }
                html += '</div>';
                window.Swal.fire({
                    title: `${item.name}`,
                    html,
                    background: '#18181b',
                    color: '#f4f4f5',
                    confirmButtonText: 'Cerrar',
                });
            }

            function loadCurrent() {
                grid.classList.toggle('is-compact', currentType === 'dragonball');
                if (currentType === 'pokemon') loadPokemon();
                else if (currentType === 'dragonball') loadDragonBall();
                else if (currentType === 'minecraft') loadMinecraft();
                else if (currentType === 'witcher3') loadWitcher3();
            }

            renderTypes();
            loadCurrent();

            search.addEventListener('input', () => applyFilter());

            loadMoreBtn.addEventListener('click', renderMore);
        })();
    </script>
@endpush