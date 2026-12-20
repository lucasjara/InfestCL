import assert from 'node:assert/strict';
import test from 'node:test';

import {
    COLLECTION_SHARE_ENDPOINT,
    buildCollectionDownloadFilename,
    buildCollectionJsonPayload,
    buildCollectionQrPayload,
    createCollectionShare,
    importCollectionEntries,
    makeQrSerializable,
    parseCollectionImport,
} from './collectionQr.js';
import { CardService } from './services/cardService.js';
import { CollectionService } from './services/collectionService.js';
import { InventoryService } from './services/inventoryService.js';

test('collection QR payload keeps every card with its quantity', () => {
    const payload = buildCollectionQrPayload(
        { id: 'default', name: 'Predeterminada' },
        [
            {
                card: makeQrSerializable({
                    id: 'pokemon-25',
                    name: 'Pikachu',
                    image: new Blob(['image'], { type: 'image/webp' }),
                }),
                quantity: 2,
            },
            { card: { id: 'card-2', name: 'Dragón' }, quantity: 1 },
        ],
    );

    assert.deepEqual(payload, {
        collection: { id: 'default', name: 'Predeterminada' },
        cards: [
            {
                card: {
                    id: 'pokemon-25',
                    name: 'Pikachu',
                    image: { type: 'image/webp', size: 5 },
                },
                quantity: 2,
            },
            { card: { id: 'card-2', name: 'Dragón' }, quantity: 1 },
        ],
    });
});

test('collection share posts the payload and returns the short URL', async () => {
    const originalFetch = globalThis.fetch;
    let request = null;

    globalThis.fetch = async (url, options) => {
        request = { url, options };
        return new Response(JSON.stringify({
            url: 'https://infest.test/api/album-shares/token-123',
            token: 'token-123',
            expires_at: '2026-12-21T12:00:00Z',
        }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
        });
    };

    try {
        const result = await createCollectionShare(
            { id: 'default', name: 'Predeterminada' },
            [{ card: { id: 'card-1', name: 'Carta' }, quantity: 1 }],
            'csrf-token',
        );

        assert.equal(request.url, COLLECTION_SHARE_ENDPOINT);
        assert.equal(request.options.method, 'POST');
        assert.equal(request.options.headers['X-CSRF-TOKEN'], 'csrf-token');
        assert.deepEqual(JSON.parse(request.options.body), {
            collection: { id: 'default', name: 'Predeterminada' },
            cards: [{ card: { id: 'card-1', name: 'Carta' }, quantity: 1 }],
        });
        assert.equal(result.url, 'https://infest.test/api/album-shares/token-123');
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test('collection share surfaces API validation errors', async () => {
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => new Response(JSON.stringify({
        message: 'La colección es demasiado grande para compartirla.',
    }), {
        status: 422,
        headers: { 'Content-Type': 'application/json' },
    });

    try {
        await assert.rejects(
            () => createCollectionShare(
                { id: 'default', name: 'Predeterminada' },
                [{ card: { id: 'card-1', name: 'Carta' }, quantity: 1 }],
            ),
            /demasiado grande/i,
        );
    } finally {
        globalThis.fetch = originalFetch;
    }
});

function createMemoryAdapter() {
    const collections = new Map();
    const cards = new Map();
    const inventory = new Map();

    return {
        collections,
        cards,
        inventory,
        putCollection: async (collection) => collections.set(collection.id, collection),
        getCollections: async () => [...collections.values()],
        getCollectionById: async (id) => collections.get(id) ?? null,
        putCard: async (card) => cards.set(card.id, card),
        getCardById: async (id) => cards.get(id) ?? null,
        addInventory: async (record) => inventory.set(record.id, record),
        putInventory: async (record) => inventory.set(record.id, record),
        getCollectionInventory: async (collectionId) => [
            ...inventory.values(),
        ].filter((record) => record.collectionId === collectionId),
        getInventoryByCollectionAndCard: async (collectionId, cardId) => [
            ...inventory.values(),
        ].find((record) => (
            record.collectionId === collectionId && record.cardId === cardId
        )) ?? null,
    };
}

test('collection JSON payload uses share shape with imageUrl and no binary image', () => {
    const payload = buildCollectionJsonPayload(
        { id: 'default', name: 'Predeterminada' },
        [
            {
                card: {
                    id: 'pokemon-25',
                    name: 'Pikachu',
                    image: new Blob(['image'], { type: 'image/webp' }),
                    imageUrl: 'https://infest.test/storage/pokemon/25.png',
                },
                quantity: 3,
            },
        ],
    );

    assert.deepEqual(payload, {
        collection: { id: 'default', name: 'Predeterminada' },
        cards: [
            {
                card: {
                    id: 'pokemon-25',
                    name: 'Pikachu',
                    image: '',
                    imageUrl: 'https://infest.test/storage/pokemon/25.png',
                },
                quantity: 3,
            },
        ],
    });
});

test('collection download filename uses a safe slug', () => {
    assert.equal(
        buildCollectionDownloadFilename({ name: 'Mi Colección Pokémon #1' }),
        'coleccion-mi-coleccion-pokemon-1.json',
    );
    assert.equal(
        buildCollectionDownloadFilename({ name: '   ' }),
        'coleccion-infest.json',
    );
});

test('collection import validation reports invalid files and entries', () => {
    assert.throws(() => parseCollectionImport(''), /vacío/i);
    assert.throws(() => parseCollectionImport('{no es json'), /JSON válido/i);
    assert.throws(
        () => parseCollectionImport(JSON.stringify({ collection: {} })),
        /lista "cards"/i,
    );
    assert.throws(
        () => parseCollectionImport(JSON.stringify({ cards: [] })),
        /no contiene cartas/i,
    );
    assert.throws(
        () => parseCollectionImport(JSON.stringify({
            cards: [
                { card: { id: 'card-1', name: 'Carta' }, quantity: 1 },
                { card: { id: '', name: 'Sin id' }, quantity: 2 },
                { card: { id: 'card-3', name: 'Mala cantidad' }, quantity: 0 },
            ],
        })),
        /Entrada 2 .*id.*Entrada 3 .*entero positivo/i,
    );

    const parsed = parseCollectionImport(JSON.stringify({
        collection: { id: 'default', name: 'Predeterminada' },
        cards: [
            {
                card: { id: 'card-1', name: 'Carta 1', imageUrl: 'https://x/1.png' },
                quantity: 2,
            },
        ],
    }));

    assert.deepEqual(parsed, {
        collection: { id: 'default', name: 'Predeterminada' },
        entries: [
            {
                card: { id: 'card-1', name: 'Carta 1', imageUrl: 'https://x/1.png' },
                quantity: 2,
            },
        ],
    });
});

test('collection import increments existing quantities and maps imageUrl for personal cards', async () => {
    const adapter = createMemoryAdapter();
    adapter.collections.set('default', { id: 'default', name: 'Predeterminada' });
    adapter.cards.set('pokemon-25', {
        id: 'pokemon-25',
        type: 'pokemon',
        name: 'Pikachu viejo',
        image: 'pokemon/25.png',
    });
    adapter.inventory.set('inv-1', {
        id: 'inv-1',
        collectionId: 'default',
        cardId: 'pokemon-25',
        quantity: 1,
    });

    let uuidCounter = 0;
    const cardService = new CardService(adapter, {
        createUuid: () => `uuid-${++uuidCounter}`,
        now: () => new Date('2026-12-20T12:00:00.000Z'),
    });
    const collectionService = new CollectionService(adapter);
    const inventoryService = new InventoryService(adapter);

    const result = await importCollectionEntries(
        'default',
        [
            {
                card: {
                    id: 'pokemon-25',
                    type: 'pokemon',
                    name: 'Pikachu',
                    image: '',
                    imageUrl: 'https://infest.test/pokemon/25.png',
                },
                quantity: 2,
            },
            {
                card: {
                    id: 'personal-abc',
                    type: 'personal',
                    name: 'Mi carta',
                    image: '',
                    imageUrl: 'https://infest.test/storage/custom.png',
                },
                quantity: 3,
            },
        ],
        { cardService, inventoryService, collectionService },
    );

    assert.deepEqual(result, { imported: 2, failures: [] });
    assert.equal(await inventoryService.getCardQuantity('default', 'pokemon-25'), 3);
    assert.equal(await inventoryService.getCardQuantity('default', 'personal-abc'), 3);

    const personalCard = await cardService.getCardById('personal-abc');
    assert.equal(personalCard.image, 'https://infest.test/storage/custom.png');
    assert.equal(personalCard.type, 'personal');
});

test('collection import reports per-card failures without hiding which entry failed', async () => {
    const adapter = createMemoryAdapter();
    adapter.collections.set('default', { id: 'default', name: 'Predeterminada' });
    const cardService = new CardService(adapter, {
        createUuid: () => 'uuid-1',
        now: () => new Date('2026-12-20T12:00:00.000Z'),
    });
    const collectionService = new CollectionService(adapter);
    const inventoryService = new InventoryService(adapter);

    const result = await importCollectionEntries(
        'default',
        [
            {
                card: { id: 'card-ok', type: 'default', name: 'Carta OK' },
                quantity: 1,
            },
            {
                card: { id: 'card-bad', type: 'tipo-invalido', name: 'Carta mala' },
                quantity: 1,
            },
        ],
        { cardService, inventoryService, collectionService },
    );

    assert.equal(result.imported, 1);
    assert.equal(result.failures.length, 1);
    assert.equal(result.failures[0].index, 1);
    assert.equal(result.failures[0].name, 'Carta mala');
    assert.match(result.failures[0].message, /type is invalid/i);
});
