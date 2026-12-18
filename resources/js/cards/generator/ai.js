export function updateAiButtonTooltip(elements) {
    const tooltip = document.getElementById('generate-ai-tooltip');
    if (!tooltip) {
        return;
    }

    const name = elements.name.value.trim() || 'esta carta';
    tooltip.textContent = `Con el "${name}" se obtendrá el resto de los datos`;
}

export function setAiButtonLoading(elements, button) {
    button.classList.add('is-loading');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    button.innerHTML = `
        <span class="generate-button__main" role="status" aria-live="polite">
            <span class="generate-ai-loading-spinner" aria-hidden="true"></span>
            Generando...
        </span>
        <span id="generate-ai-tooltip" class="generate-ai-tooltip" role="tooltip"></span>
    `;
    updateAiButtonTooltip(elements);
}

export function setAiButtonReady(elements, button) {
    button.classList.remove('is-loading');
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.innerHTML = `
        <span class="generate-button__main">
            <i data-lucide="bot"></i>
            Generar con IA
        </span>
        <small>Crea contenido dinámico<br>con inteligencia artificial</small>
        <span id="generate-ai-tooltip" class="generate-ai-tooltip" role="tooltip"></span>
    `;
    updateAiButtonTooltip(elements);
    if (window.lucide) window.lucide.createIcons({ icons: window.lucide.icons });
}

export function initAiButtons({ elements, state, dispatchCardReady, showToast }) {
    document.querySelectorAll('.generate-button--ai').forEach((button) => {
        button.addEventListener('click', async () => {
            const name = elements.name.value.trim();
            if (!name) {
                showToast({
                    icon: 'warning',
                    title: 'Nombre requerido',
                    text: 'Escribe un nombre para la carta antes de generar con IA.',
                });
                return;
            }

            const category = elements.category.value;
            const type = elements.name.value.trim().toLowerCase();
            const categories = Array.from(elements.category.options || [])
                .map((option) => option.value)
                .filter(Boolean);

            setAiButtonLoading(elements, button);

            try {
                const res = await fetch('/api/cards/generate-ai', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify({ name, category, type, categories }),
                });
                const data = await res.json();

                if (!res.ok || !data.success) throw new Error(data.error || 'Error al generar');

                elements.description.value = data.description;
                if (categories.includes(data.category)) {
                    elements.category.value = data.category;
                }
                elements.level.value = data.level;
                elements.description.dispatchEvent(new Event('input'));

                if (data.image_url) {
                    elements.previewImage.src = data.image_url;
                }

                state.currentCard = {
                    ...state.currentCard,
                    description: elements.description.value,
                    category: elements.category.value,
                    level: Number(elements.level.value) || data.level,
                    ...(data.image_url ? { image: data.image_url } : {}),
                };
                dispatchCardReady();

                if (elements.descriptionCounter) {
                    elements.descriptionCounter.textContent = `${data.description.length} / 120`;
                }

                showToast({
                    icon: 'success',
                    title: '¡Generado!',
                    text: 'Descripción, categoría y nivel creados con IA.',
                    timer: 2500,
                });
            } catch (error) {
                showToast({
                    icon: 'error',
                    title: 'Error',
                    text: error.message,
                });
            } finally {
                setAiButtonReady(elements, button);
            }
        });
    });
}
