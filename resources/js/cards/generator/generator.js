import {
    API_CHECK_ENDPOINTS,
    API_TYPES,
    RANDOM_CARDS,
    getCategoryOptions,
} from './data.js';
import { fetchRandomCard, getPokemonById, getPokemonList } from './api.js';
import { clamp, preloadImage } from './image.js';
import {
    applyImageAdjustment as applyImageAdjustmentTo,
    resetImageAdjustment as resetImageAdjustmentTo,
    updatePreview as updatePreviewFor,
} from './preview.js';
import { initAiButtons, updateAiButtonTooltip } from './ai.js';
import { initGeneratorTabs } from './tabs.js';
import { showToast } from './toast.js';

const DEFAULT_CARD = {
    id: 'default-dragon-astral',
    type: 'default',
    name: 'Dragón Astral',
    description: 'Una criatura ancestral que domina la energía de las estrellas.',
    category: 'magic',
    level: 5,
    image: 'images/cards/dragon-astral.webp',
};

const KONAMI_CODE = [
    'arrowup', 'arrowup', 'arrowdown', 'arrowdown',
    'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a',
];
const POKEMON_SPRITE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

function formatPokemonName(name) {
    return String(name ?? '')
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function normalizeSearchText(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function escapeHtml(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function readConfig() {
    const page = document.querySelector('.card-generator-page');

    return {
        imageBaseUrl: page?.dataset.cardImageBaseUrl ?? '/images/cards',
        imageFallbackUrl: page?.dataset.cardImageFallbackUrl ?? '/images/cards/dragon-astral.webp',
    };
}

function collectElements() {
    return {
        name: document.getElementById('card-name'),
        description: document.getElementById('card-description'),
        category: document.getElementById('card-category'),
        level: document.getElementById('card-level'),
        image: document.getElementById('card-image'),

        previewName: document.getElementById('preview-name'),
        previewDescription: document.getElementById('preview-description'),
        previewCategory: document.getElementById('preview-category'),
        previewLevel: document.getElementById('preview-level'),
        previewImage: document.getElementById('preview-image'),
        previewNumber: document.getElementById('preview-number'),
        descriptionCounter: document.getElementById('description-counter'),

        imageAdjustments: document.getElementById('image-adjustments'),
        imageZoom: document.getElementById('image-zoom'),
        imageZoomValue: document.getElementById('image-zoom-value'),
        imageHorizontal: document.getElementById('image-horizontal'),
        imageVertical: document.getElementById('image-vertical'),
        resetImage: document.getElementById('reset-image'),

        cardLoading: document.getElementById('card-loading'),
    };
}

function createState() {
    return {
        previousIndex: -1,
        usedStarWarsNumbers: new Set(),
        uploadedImageUrl: null,
        cardBlobUrl: null,
        dragStart: null,
        imageLoadRequest: 0,
        cardType: 'default',
        currentCard: { ...DEFAULT_CARD },
        apiStatus: Object.fromEntries(API_TYPES.map((type) => [type, true])),
        lastApiSelection: [],
        konamiUnlocked: false,
        specificPokemonId: null,
    };
}

export function initCardGenerator() {
    if (!document.getElementById('card-form')) {
        return;
    }

    if (window.lucide) window.lucide.createIcons({ icons: window.lucide.icons });

    document.querySelectorAll('.form-field label svg, .panel-kicker svg').forEach((svg) => {
        svg.setAttribute('width', '12');
        svg.setAttribute('height', '12');
        svg.style.width = '12px';
        svg.style.height = '12px';
    });

    initGeneratorTabs();

    const grid = document.querySelector('.generator-grid');
    if (grid && !(window.matchMedia?.('(max-width: 800px)').matches ?? false)) {
        const top = grid.getBoundingClientRect().top + window.scrollY - 20;
        window.scrollTo({ top, behavior: 'smooth' });
    }

    const form = document.getElementById('card-form');
    const generateButton = document.querySelector('.generate-button');
    const elements = collectElements();
    const state = createState();
    const { imageBaseUrl, imageFallbackUrl } = readConfig();

    let konamiProgress = 0;

    function unlockKonami() {
        if (state.konamiUnlocked) return;
        state.konamiUnlocked = true;
        showToast({
            icon: 'success',
            title: 'Código Konami activado',
            text: 'Selecciona solo Pokémon al obtener por API para elegir uno específico.',
            timer: 5000,
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.repeat) return;
        const key = event.key.toLowerCase();

        if (key === KONAMI_CODE[konamiProgress]) {
            konamiProgress += 1;
            if (konamiProgress === KONAMI_CODE.length) {
                konamiProgress = 0;
                unlockKonami();
            }
            return;
        }

        konamiProgress = key === KONAMI_CODE[0] ? 1 : 0;
    });

    function dispatchCardReady() {
        document.dispatchEvent(new CustomEvent('infest:card-ready', {
            detail: { ...state.currentCard },
        }));
    }

    function dispatchCardGenerated() {
        document.dispatchEvent(new CustomEvent('infest:card-generated'));
    }

    function updatePreview() {
        updatePreviewFor(elements, state, dispatchCardReady);
    }

    function applyImageAdjustment() {
        applyImageAdjustmentTo(elements);
    }

    function resetImageAdjustment() {
        resetImageAdjustmentTo(elements);
    }

    function playCardReveal() {
        if (!window.InfestCardReveal) return;
        const source = document.querySelector('.generated-card');
        window.InfestCardReveal.play({ card: { ...state.currentCard }, source });
    }

    function getRandomIndex() {
        let index;

        do {
            index = Math.floor(Math.random() * RANDOM_CARDS.length);
        } while (index === state.previousIndex && RANDOM_CARDS.length > 1);

        state.previousIndex = index;
        return index;
    }

    function getUniqueStarWarsNumber() {
        if (state.usedStarWarsNumbers.size >= 964) {
            state.usedStarWarsNumbers.clear();
        }
        let number;
        do {
            number = Math.floor(Math.random() * 964) + 1;
        } while (state.usedStarWarsNumbers.has(number));
        state.usedStarWarsNumbers.add(number);
        return number;
    }

    async function setCardImage(url, onLoad) {
        const requestId = ++state.imageLoadRequest;

        try {
            await preloadImage(url);
            if (requestId === state.imageLoadRequest) {
                elements.previewImage.src = url;
            }
        } catch {
            await preloadImage(imageFallbackUrl);
            if (requestId === state.imageLoadRequest) {
                elements.previewImage.src = imageFallbackUrl;
            }
        } finally {
            if (typeof onLoad === 'function') {
                onLoad();
            }
        }
    }

    function setCategories(type) {
        const options = getCategoryOptions(type);
        elements.category.innerHTML = options
            .map(({ value, label }) => `<option value="${value}">${label}</option>`)
            .join('');
    }

    async function checkApis() {
        await Promise.all(Object.entries(API_CHECK_ENDPOINTS).map(async ([key, url]) => {
            try {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 8000);
                const res = await fetch(url, { signal: controller.signal });
                clearTimeout(timer);
                state.apiStatus[key] = res.ok;
            } catch {
                state.apiStatus[key] = false;
            }
        }));
    }

    let cardTiltInstance = null;
    function tryAttachTilt() {
        const card3d = document.querySelector('.generated-card.card-3d');
        if (card3d && window.InfestCardTilt) {
            if (cardTiltInstance) {
                cardTiltInstance.destroy();
                cardTiltInstance = null;
            }
            cardTiltInstance = window.InfestCardTilt.attach(card3d);
        } else {
            setTimeout(tryAttachTilt, 50);
        }
    }

    generateButton.addEventListener('click', async () => {
        const normalizedName = elements.name.value.trim().toLowerCase();
        const type = API_TYPES.includes(normalizedName) ? normalizedName : 'default';
        const requestedPokemonId = type === 'pokemon' ? state.specificPokemonId : null;
        state.specificPokemonId = null;

        if (type !== 'default' && !state.apiStatus[type]) {
            showToast({
                icon: 'error',
                title: 'API con problemas',
                text: 'Esta API está con problemas, vuelve a intentarlo más tarde.',
                timer: 4000,
            });
            return;
        }

        elements.cardLoading.style.display = 'flex';

        try {
            const card = type === 'default'
                ? RANDOM_CARDS[getRandomIndex()]
                : type === 'pokemon' && requestedPokemonId
                    ? await getPokemonById(requestedPokemonId)
                    : await fetchRandomCard(type, imageFallbackUrl);

            state.cardType = type;
            const usesExternalApi = type !== 'default';

            setCategories(type);
            elements.level.value = usesExternalApi ? card.level : Math.floor(Math.random() * 10) + 1;

            if (card.image instanceof Blob) {
                if (state.cardBlobUrl) {
                    URL.revokeObjectURL(state.cardBlobUrl);
                }
                state.cardBlobUrl = URL.createObjectURL(card.image);
                await setCardImage(state.cardBlobUrl, () => {
                    elements.cardLoading.style.display = 'none';
                });
            } else {
                await setCardImage(
                    usesExternalApi ? card.image : `${imageBaseUrl}/${encodeURIComponent(card.image)}`,
                    () => {
                        elements.cardLoading.style.display = 'none';
                    }
                );
            }

            const baseCard = {
                type,
                name: card.name,
                description: card.description,
                category: card.category,
                level: card.level,
                image: card.image,
            };

            if (type === 'pokemon') {
                state.currentCard = { id: `pokemon-${card.id}`, externalId: card.id, ...baseCard };
            } else if (type === 'witcher3' || type === 'harrypotter') {
                state.currentCard = { id: card.id, externalId: card.externalId || card.id, ...baseCard };
            } else if (type === 'default') {
                state.currentCard = {
                    id: card.id,
                    type: 'default',
                    name: card.name,
                    description: card.description,
                    category: card.category,
                    level: Number(elements.level.value),
                    image: `images/cards/${card.image}`,
                };
            } else {
                state.currentCard = { id: card.id, externalId: card.id, ...baseCard };
            }

            elements.name.value = card.name;
            elements.description.value = card.description;
            elements.category.value = card.category;

            if (type === 'pokemon') {
                elements.previewNumber.textContent = `#${String(card.id).padStart(4, '0')}`;
            } else if (type === 'dragonball') {
                elements.previewNumber.textContent = `#${String(card.id).replace('db-', '').padStart(4, '0')}`;
            } else if (type === 'starwars') {
                elements.previewNumber.textContent = `#${getUniqueStarWarsNumber().toString().padStart(4, '0')}`;
            } else if (type === 'minecraft' || type === 'witcher3' || type === 'harrypotter') {
                elements.previewNumber.textContent = `#${String(Math.floor(Math.random() * 9000) + 1000)}`;
            } else {
                elements.previewNumber.textContent = '#0052';
            }

            if (elements.imageAdjustments) elements.imageAdjustments.disabled = true;
            elements.previewImage.classList.remove('is-adjustable');
            elements.previewImage.classList.toggle(
                'is-api-image',
                usesExternalApi && !(card.image instanceof Blob)
            );

            if (type !== 'default') {
                window.notifyAchievement?.(`${type}_collected`);
            }

            resetImageAdjustment();
            tryAttachTilt();
            updatePreview();
            dispatchCardGenerated();
            playCardReveal();
        } catch (error) {
            console.error(error);
        }
    });

    elements.name.addEventListener('input', () => {
        updatePreview();
        updateAiButtonTooltip(elements);
    });
    elements.description.addEventListener('input', updatePreview);
    elements.category.addEventListener('change', updatePreview);
    elements.level.addEventListener('input', updatePreview);
    if (elements.imageZoom) elements.imageZoom.addEventListener('input', applyImageAdjustment);
    if (elements.imageHorizontal) elements.imageHorizontal.addEventListener('input', applyImageAdjustment);
    if (elements.imageVertical) elements.imageVertical.addEventListener('input', applyImageAdjustment);
    if (elements.resetImage) elements.resetImage.addEventListener('click', resetImageAdjustment);

    elements.image.addEventListener('change', () => {
        const file = elements.image.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            window.alert('Selecciona un archivo de imagen válido.');
            elements.image.value = '';
            return;
        }

        if (state.uploadedImageUrl) {
            URL.revokeObjectURL(state.uploadedImageUrl);
        }

        ++state.imageLoadRequest;
        if (state.cardBlobUrl) {
            URL.revokeObjectURL(state.cardBlobUrl);
            state.cardBlobUrl = null;
        }
        state.uploadedImageUrl = URL.createObjectURL(file);
        elements.previewImage.src = state.uploadedImageUrl;
        if (elements.imageAdjustments) elements.imageAdjustments.disabled = false;
        elements.previewImage.classList.add('is-adjustable');
        elements.previewImage.classList.remove('is-api-image');
        resetImageAdjustment();
        state.currentCard = {
            id: crypto.randomUUID(),
            type: 'personal',
            name: elements.name.value || 'Carta personal',
            description: elements.description.value || '',
            category: elements.category.value,
            level: Number(elements.level.value) || 1,
            image: file,
        };
        dispatchCardReady();
    });

    elements.previewImage.addEventListener('pointerdown', (event) => {
        if (!elements.imageAdjustments || elements.imageAdjustments.disabled) {
            return;
        }

        state.dragStart = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            horizontal: Number(elements.imageHorizontal.value),
            vertical: Number(elements.imageVertical.value),
        };

        elements.previewImage.classList.add('is-dragging');
        elements.previewImage.setPointerCapture(event.pointerId);
        event.preventDefault();
    });

    elements.previewImage.addEventListener('pointermove', (event) => {
        if (!state.dragStart || state.dragStart.pointerId !== event.pointerId) {
            return;
        }

        const horizontal = clamp(state.dragStart.horizontal + event.clientX - state.dragStart.startX, -100, 100);
        const vertical = clamp(state.dragStart.vertical + event.clientY - state.dragStart.startY, -100, 100);

        elements.imageHorizontal.value = String(Math.round(horizontal));
        elements.imageVertical.value = String(Math.round(vertical));
        applyImageAdjustment();
    });

    const finishImageDrag = (event) => {
        if (!state.dragStart || state.dragStart.pointerId !== event.pointerId) {
            return;
        }

        elements.previewImage.classList.remove('is-dragging');

        if (elements.previewImage.hasPointerCapture(event.pointerId)) {
            elements.previewImage.releasePointerCapture(event.pointerId);
        }

        state.dragStart = null;
    };

    elements.previewImage.addEventListener('pointerup', finishImageDrag);
    elements.previewImage.addEventListener('pointercancel', finishImageDrag);

    async function applyAiCardResult(data, categories) {
        elements.description.value = data.description ?? '';
        if (categories.includes(data.category)) {
            elements.category.value = data.category;
        }
        elements.level.value = data.level;

        if (data.image_url) {
            if (elements.imageAdjustments) elements.imageAdjustments.disabled = true;
            elements.previewImage.classList.remove('is-adjustable', 'is-api-image');
        }

        state.currentCard = {
            ...state.currentCard,
            description: elements.description.value,
            category: elements.category.value,
            level: Number(elements.level.value) || data.level,
            ...(data.image_url ? { image: data.image_url } : {}),
        };

        resetImageAdjustment();
        tryAttachTilt();

        if (data.image_url) {
            await setCardImage(data.image_url);
        }

        updatePreview();
        dispatchCardGenerated();
        playCardReveal();
    }

    initAiButtons({ elements, showToast, applyAiCardResult });

    let pokemonCatalogPromise = null;

    function loadPokemonCatalog() {
        if (!pokemonCatalogPromise) {
            pokemonCatalogPromise = getPokemonList().catch((error) => {
                pokemonCatalogPromise = null;
                throw error;
            });
        }
        return pokemonCatalogPromise;
    }

    async function promptSpecificPokemon() {
        if (!window.Swal) return null;

        if (elements.cardLoading) elements.cardLoading.style.display = 'flex';
        let catalog;
        try {
            catalog = await loadPokemonCatalog();
        } catch (error) {
            console.error(error);
            showToast({
                icon: 'error',
                title: 'No se pudo cargar la lista',
                text: 'No se pudieron obtener los Pokémon disponibles. Inténtalo nuevamente.',
                timer: 4000,
            });
            return null;
        } finally {
            if (elements.cardLoading) elements.cardLoading.style.display = 'none';
        }

        if (!catalog.length) {
            showToast({
                icon: 'error',
                title: 'Sin Pokémon disponibles',
                text: 'La API no devolvió Pokémon para seleccionar.',
                timer: 4000,
            });
            return null;
        }

        const optionsHtml = catalog.map((pokemon) => {
            const displayName = formatPokemonName(pokemon.name);
            const number = `#${String(pokemon.id).padStart(4, '0')}`;
            const search = normalizeSearchText(`${displayName} ${pokemon.name} ${pokemon.id}`);
            return `<button type="button" class="pokemon-picker-option" data-pokemon-id="${pokemon.id}" data-pokemon-search="${escapeHtml(search)}" role="option" aria-selected="false"><img src="${POKEMON_SPRITE_URL}/${pokemon.id}.png" alt="" width="28" height="28" loading="lazy"><span>${escapeHtml(displayName)}</span><small>${number}</small></button>`;
        }).join('');

        let selectedPokemonId = null;

        const result = await window.Swal.fire({
            title: 'Elige tu Pokémon',
            html: `<div class="pokemon-picker-shell">
                <input type="search" id="pokemon-picker-search" class="pokemon-picker-search" placeholder="Buscar por nombre o número..." autocomplete="off" aria-label="Buscar Pokémon">
                <div id="pokemon-picker-list" class="pokemon-picker-list" role="listbox" aria-label="Pokémon disponibles">${optionsHtml}</div>
                <p id="pokemon-picker-empty" class="pokemon-picker-empty" hidden>No se encontraron Pokémon.</p>
            </div>`,
            width: 700,
            background: '#18181b',
            color: '#f4f4f5',
            confirmButtonText: 'Obtener este Pokémon',
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            focusConfirm: false,
            didOpen: () => {
                const container = window.Swal.getHtmlContainer();
                const search = container?.querySelector('#pokemon-picker-search');
                const empty = container?.querySelector('#pokemon-picker-empty');
                const options = Array.from(container?.querySelectorAll('.pokemon-picker-option') ?? []);

                options.forEach((option) => {
                    option.addEventListener('click', () => {
                        options.forEach((item) => {
                            item.classList.remove('is-selected');
                            item.setAttribute('aria-selected', 'false');
                        });
                        option.classList.add('is-selected');
                        option.setAttribute('aria-selected', 'true');
                        selectedPokemonId = Number(option.dataset.pokemonId);
                    });
                });

                search?.addEventListener('input', () => {
                    const query = normalizeSearchText(search.value);
                    let visible = 0;
                    options.forEach((option) => {
                        const matches = !query || option.dataset.pokemonSearch.includes(query);
                        option.hidden = !matches;
                        if (matches) visible += 1;
                    });
                    if (empty) empty.hidden = visible > 0;
                });

                search?.addEventListener('keydown', (event) => {
                    if (event.key !== 'Enter') return;
                    const firstMatch = options.find((option) => !option.hidden);
                    if (firstMatch) {
                        event.preventDefault();
                        firstMatch.click();
                    }
                });

                search?.focus({ preventScroll: true });
            },
            preConfirm: () => {
                if (!selectedPokemonId) {
                    window.Swal.showValidationMessage('Selecciona un Pokémon de la lista');
                    return false;
                }
                const selected = catalog.find((pokemon) => pokemon.id === selectedPokemonId);
                if (!selected) {
                    window.Swal.showValidationMessage('Selecciona un Pokémon válido');
                    return false;
                }
                return selected;
            },
        });

        if (!result.isConfirmed || !result.value) return null;
        return result.value;
    }

    document.querySelectorAll('.generate-button--api').forEach((button) => {
        button.addEventListener('click', async () => {
            const apiOptions = [
                { value: 'pokemon', label: 'Pokémon', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><circle cx="12" cy="12" r="3" fill="#ef4444"/></svg>' },
                { value: 'starwars', label: 'Star Wars', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#facc15" stroke-width="2"><path d="M12 2l2.4 7.4H22l-5.8 4.2 2.2 7.4L12 16.8 5.6 21l2.2-7.4L2 9.4h7.6z"/></svg>' },
                { value: 'dragonball', label: 'Dragon Ball', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#f97316" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="1" fill="#f97316"/><circle cx="9" cy="13" r="1" fill="#f97316"/><circle cx="15" cy="13" r="1" fill="#f97316"/><circle cx="12" cy="15" r="1" fill="#f97316"/></svg>' },
                { value: 'minecraft', label: 'Minecraft', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#22c55e" stroke-width="2"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 2v10M3 7l9 5 9-5"/></svg>' },
                { value: 'witcher3', label: 'The Witcher 3', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#d4af37" stroke-width="2"><path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>' },
                { value: 'harrypotter', label: 'Harry Potter', icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#a855f7" stroke-width="2"><path d="M2 12h5l2-7 4 14 2-7h7"/></svg>' },
            ];

            const result = await window.Swal.fire({
                title: 'Selecciona APIs',
                html: `                <style>
                    .api-options-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.6rem;text-align:left;width:100%;min-width:0}
                    .api-card{position:relative;display:flex;align-items:center;gap:.5rem;min-height:44px;min-width:0;box-sizing:border-box;padding:.6rem .7rem;border:1px solid #393440;border-radius:10px;cursor:pointer;background:#211d27;transition:border-color .15s,background .15s}
                    .api-card:hover{border-color:#6c28d9}
                    .api-card:has(input:checked){border-color:#a855f7;background:#2a1f45;box-shadow:0 0 12px rgba(168,85,247,.4)}
                    .api-card input{position:absolute;opacity:0;pointer-events:none}
                    .api-card .api-checkmark{margin-left:auto;font-size:.9rem;color:#a855f7;opacity:0;flex-shrink:0}
                    .api-card:has(input:checked) .api-checkmark{opacity:1}
                    .api-card--down{opacity:.5;cursor:not-allowed}
                    .api-card span{min-width:0;overflow-wrap:anywhere}
                    .api-konami-hint{margin:0 0 .7rem;padding:.5rem .65rem;border:1px solid rgba(168,85,247,.45);border-radius:9px;background:rgba(168,85,247,.12);color:#d8b4fe;font-size:.78rem;text-align:left}
                    .swal2-actions .swal2-confirm,.swal2-actions .swal2-cancel{min-height:44px}
                    @media (max-width:420px){.api-options-grid{grid-template-columns:1fr}}
                </style>
                ${state.konamiUnlocked ? '<p class="api-konami-hint">Código Konami activo: si eliges solo Pokémon y presionas Obtener, podrás seleccionar uno específico.</p>' : ''}
                <div class="api-options-grid">${apiOptions
                    .map((option) => {
                        const down = state.apiStatus[option.value] === false;
                        const label = option.value === 'pokemon' && state.konamiUnlocked
                            ? `${option.label} <small style="color:#c084fc">(elegir específico)</small>`
                            : option.label;
                        return `<label class="api-card${down ? ' api-card--down' : ''}">${option.icon}<input type="checkbox" class="api-check" value="${option.value}" ${down ? 'disabled' : ''} ${state.lastApiSelection.includes(option.value) && !down ? 'checked' : ''}> <span style="font-size:.9rem">${label}${down ? ' <small style="color:#ef4444">(no disponible)</small>' : ''}</span><span class="api-checkmark">✓</span></label>`;
                    }).join('')}</div>`,
                confirmButtonText: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px;margin-right:6px"><path d="M5 12h14M13 6l6 6-6 6"/></svg> Obtener',
                cancelButtonText: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px;margin-right:6px"><path d="M18 6L6 18M6 6l12 12"/></svg> Cancelar',
                showCancelButton: true,
                background: '#18181b',
                color: '#f4f4f5',
                preConfirm: () => {
                    const checked = [...document.querySelectorAll('.api-check:checked')].map((input) => input.value);
                    if (!checked.length) {
                        window.Swal.showValidationMessage('Selecciona al menos una API');
                        return false;
                    }
                    return checked;
                },
            });

            if (!result.isConfirmed || !result.value) return;

            state.lastApiSelection = result.value;

            if (state.konamiUnlocked && result.value.length === 1 && result.value[0] === 'pokemon') {
                const selected = await promptSpecificPokemon();
                if (!selected) return;
                state.specificPokemonId = selected.id;
                elements.name.value = 'pokemon';
                updatePreview();
                generateButton.click();
                return;
            }

            const type = state.lastApiSelection[Math.floor(Math.random() * state.lastApiSelection.length)];
            elements.name.value = type;
            updatePreview();
            generateButton.click();
        });
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
    });

    checkApis();

    tryAttachTilt();
    updatePreview();
}
