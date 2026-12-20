export const COLLECTION_SHARE_ENDPOINT = '/api/album-shares';

export function makeQrSerializable(value) {
    if (value instanceof Blob) {
        return {
            type: value.type,
            size: value.size,
        };
    }

    if (Array.isArray(value)) {
        return value.map((item) => makeQrSerializable(item));
    }

    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [
                key,
                makeQrSerializable(item),
            ]),
        );
    }

    return value;
}

export function buildCollectionQrPayload(collection, cards) {
    return {
        collection: {
            id: collection.id,
            name: collection.name,
        },
        cards: cards.map(({ card, quantity }) => ({
            card,
            quantity,
        })),
    };
}

export function buildCollectionJsonPayload(collection, entries) {
    return buildCollectionQrPayload(
        collection,
        entries.map(({ card, quantity }) => ({
            card: {
                ...makeQrSerializable(card),
                image: '',
            },
            quantity,
        })),
    );
}

export function slugifyCollectionName(name) {
    return String(name ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export function buildCollectionDownloadFilename(collection) {
    const slug = slugifyCollectionName(collection?.name);
    return `coleccion-${slug || 'infest'}.json`;
}

export function parseCollectionImport(text) {
    if (typeof text !== 'string' || text.trim() === '') {
        throw new Error('El archivo está vacío.');
    }

    let data;

    try {
        data = JSON.parse(text);
    } catch {
        throw new Error('El archivo no contiene un JSON válido.');
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('El JSON debe ser un objeto con una lista "cards".');
    }

    if (!Array.isArray(data.cards)) {
        throw new Error('El JSON no contiene la lista "cards".');
    }

    if (data.cards.length === 0) {
        throw new Error('El archivo no contiene cartas para importar.');
    }

    const errors = [];
    const entries = [];

    data.cards.forEach((entry, index) => {
        const position = index + 1;

        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
            errors.push(`Entrada ${position}: formato inválido.`);
            return;
        }

        const card = entry.card;

        if (!card || typeof card !== 'object' || Array.isArray(card)) {
            errors.push(`Entrada ${position}: falta la carta.`);
            return;
        }

        const id = String(card.id ?? '').trim();
        const name = String(card.name ?? '').trim();
        const quantity = entry.quantity;
        const label = name || id || `entrada ${position}`;

        if (!id) {
            errors.push(`Entrada ${position} (${label}): la carta no tiene id.`);
        }

        if (!name) {
            errors.push(`Entrada ${position} (${label}): la carta no tiene nombre.`);
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            errors.push(
                `Entrada ${position} (${label}): la cantidad debe ser un entero positivo.`,
            );
        }

        entries.push({
            card: { ...card, id, name },
            quantity,
        });
    });

    if (errors.length > 0) {
        throw new Error(
            `El JSON de la colección contiene errores: ${errors.join(' ')}`,
        );
    }

    const collection = data.collection && typeof data.collection === 'object'
        ? {
            id: data.collection.id,
            name: data.collection.name,
        }
        : null;

    return { collection, entries };
}

export function normalizeImportedCard(card) {
    const rawImage = card?.image;
    const hasStringImage = typeof rawImage === 'string' && rawImage.trim() !== '';
    const image = hasStringImage
        ? rawImage
        : (typeof card?.imageUrl === 'string' ? card.imageUrl : '');

    return {
        ...card,
        id: String(card?.id ?? '').trim(),
        name: String(card?.name ?? '').trim(),
        type: String(card?.type ?? 'default'),
        image,
    };
}

export async function importCollectionEntries(
    collectionId,
    entries,
    { cardService, inventoryService, collectionService = null },
) {
    if (collectionService) {
        const collection = await collectionService.getCollectionById(collectionId);

        if (!collection) {
            throw new Error('La colección actual no existe.');
        }
    }

    let imported = 0;
    const failures = [];

    for (let index = 0; index < entries.length; index += 1) {
        const { card: rawCard, quantity } = entries[index];
        const name = String(rawCard?.name ?? '').trim();

        try {
            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error('La cantidad debe ser un entero positivo.');
            }

            const normalized = normalizeImportedCard(rawCard);
            const existingCard = await cardService.getCardById(normalized.id);
            const card = await cardService.createCard(
                existingCard
                    ? {
                        ...existingCard,
                        ...normalized,
                        id: existingCard.id,
                        createdAt: existingCard.createdAt ?? normalized.createdAt,
                    }
                    : normalized,
            );
            const inventoryRecord = await inventoryService.getInventoryRecord(
                collectionId,
                card.id,
            );
            const currentQuantity = inventoryRecord?.quantity ?? 0;

            await inventoryService.updateCardQuantity(
                collectionId,
                card.id,
                currentQuantity + quantity,
            );
            imported += 1;
        } catch (error) {
            failures.push({
                index,
                name,
                message: error instanceof Error && error.message
                    ? error.message
                    : 'No fue posible importar la carta.',
            });
        }
    }

    return { imported, failures };
}

function resolveErrorMessage(data, status) {
    const firstValidationError = data?.errors
        ? Object.values(data.errors).flat().find(Boolean)
        : null;

    return firstValidationError
        ?? data?.message
        ?? `No fue posible crear el enlace de la colección (${status}).`;
}

export async function createCollectionShare(collection, cards, csrfToken = null) {
    const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    };

    if (csrfToken) {
        headers['X-CSRF-TOKEN'] = csrfToken;
    }

    const response = await fetch(COLLECTION_SHARE_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify(buildCollectionQrPayload(collection, cards)),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.url) {
        throw new Error(resolveErrorMessage(data, response.status));
    }

    return data;
}
