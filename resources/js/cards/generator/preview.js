import { resolveCategory } from './data.js';

export function updatePreview(elements, state, dispatchCardReady) {
    const category = resolveCategory(state.cardType, elements.category.value);

    elements.previewCategory.textContent = category.label;

    if (state.cardType === 'default') {
        elements.previewNumber.textContent = '#0052';
    }

    elements.previewName.textContent = elements.name.value || 'Carta sin nombre';
    elements.previewDescription.textContent = elements.description.value || 'Sin descripción disponible.';

    if (elements.descriptionCounter) {
        elements.descriptionCounter.textContent = `${(elements.description.value || '').length} / 120`;
    }

    const level = Math.min(50, Math.max(1, Number(elements.level.value) || 1));

    elements.previewLevel.textContent = Array.from(
        { length: level },
        () => '●'
    ).join(' ');

    document.querySelector('.generated-card')?.style.setProperty('--category-color', category.color);

    state.currentCard = {
        ...state.currentCard,
        name: elements.name.value || 'Carta sin nombre',
        description: elements.description.value || 'Sin descripción disponible.',
        category: elements.category.value,
        level,
    };

    dispatchCardReady();
}

export function applyImageAdjustment(elements) {
    if (!elements.imageZoom) return;

    const zoom = Number(elements.imageZoom.value);
    const horizontal = Number(elements.imageHorizontal.value);
    const vertical = Number(elements.imageVertical.value);

    elements.imageZoomValue.textContent = `${zoom}%`;
    elements.previewImage.style.transform =
        `translate(${horizontal}px, ${vertical}px) scale(${zoom / 100})`;
}

export function resetImageAdjustment(elements) {
    if (!elements.imageZoom) return;

    elements.imageZoom.value = '100';
    elements.imageHorizontal.value = '0';
    elements.imageVertical.value = '0';
    applyImageAdjustment(elements);
}
