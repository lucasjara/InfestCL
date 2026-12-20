import {
    DRAGONBALL_API_URL,
    MINECRAFT_API_URL,
    POKEAPI_URL,
    categorizeDragonBall,
    categorizeMinecraft,
    categorizeStarWars,
} from './data.js';
import { normalizeCardImage } from './image.js';

export async function translateToSpanish(text, maxLength = 500) {
    const source = String(text ?? '').trim();
    if (!source) return text;

    const query = source.length > maxLength ? source.slice(0, maxLength) : source;

    try {
        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=en|es`
        );
        const data = await response.json();
        return data?.responseData?.translatedText || text;
    } catch {
        return text;
    }
}

function truncateDescription(description) {
    if (description.length > 105) {
        return description.slice(0, 105).trimEnd() + '...';
    }
    return description;
}

function fallbackCard(id, name, description, category, fallbackUrl) {
    return {
        id,
        name,
        description,
        category,
        level: 1,
        image: fallbackUrl,
    };
}

async function getPokemon(pokemonId) {
    const [pokemonResponse, speciesResponse] = await Promise.all([
        fetch(`${POKEAPI_URL}/pokemon/${pokemonId}`),
        fetch(`${POKEAPI_URL}/pokemon-species/${pokemonId}`),
    ]);

    if (!pokemonResponse.ok || !speciesResponse.ok) {
        throw new Error('No se pudo obtener el Pokémon');
    }

    const pokemon = await pokemonResponse.json();
    const species = await speciesResponse.json();

    const descriptionEntry = species.flavor_text_entries.find(
        (entry) => entry.language.name === 'es'
    ) || species.flavor_text_entries.find(
        (entry) => entry.language.name === 'en'
    );

    let description = descriptionEntry?.flavor_text ?? 'Descripción no disponible';

    if (descriptionEntry?.language.name === 'en') {
        description = await translateToSpanish(description);
    }

    let level;

    if (species.is_mythical) {
        level = 10;
    } else if (species.is_legendary) {
        level = 9;
    } else if (species.is_baby) {
        level = 1;
    } else {
        const rate = species.capture_rate;

        if (rate <= 30) level = 8;
        else if (rate <= 60) level = 7;
        else if (rate <= 100) level = 6;
        else if (rate <= 150) level = 5;
        else if (rate <= 200) level = 4;
        else if (rate <= 254) level = 3;
        else level = 2;
    }

    return {
        id: pokemon.id,
        name: pokemon.name,
        description: String(description).replace(/[\n\f]/g, ' ') || 'Sin descripción disponible.',
        category: pokemon.types[0].type.name,
        level,
        image: pokemon.sprites.other?.['official-artwork']?.front_default
            || pokemon.sprites.front_default,
    };
}

export async function getPokemonById(pokemonId) {
    const id = Number(pokemonId);
    if (!Number.isInteger(id) || id < 1 || id > 1025) {
        throw new Error('Pokémon inválido');
    }
    return getPokemon(id);
}

export async function getPokemonList() {
    const response = await fetch(`${POKEAPI_URL}/pokemon?limit=1025`);
    if (!response.ok) {
        throw new Error('No se pudo obtener la lista de Pokémon');
    }

    const data = await response.json();
    return (data.results ?? []).map((item, index) => {
        const match = String(item.url ?? '').match(/\/pokemon\/(\d+)\/?$/);
        return {
            id: match ? Number(match[1]) : index + 1,
            name: item.name,
        };
    });
}

async function getRandomPokemon() {
    return getPokemon(Math.floor(Math.random() * 1025) + 1);
}

async function getRandomStarWars(fallbackUrl) {
    try {
        let response;
        for (let attempt = 0; attempt < 3; attempt += 1) {
            response = await fetch('https://starwars-databank-server.onrender.com/api/v1/characters?page=1&limit=100');
            if (response.ok) break;
            if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        if (!response.ok) throw new Error('No se pudo obtener personajes de Star Wars');

        const data = await response.json();
        const characters = data.data;
        if (!characters || characters.length === 0) throw new Error('Sin personajes disponibles');

        const character = characters[Math.floor(Math.random() * characters.length)];
        const category = categorizeStarWars(character.name);
        const level = Math.floor(Math.random() * 10) + 1;

        let description = character.description || `Personaje de Star Wars ${character.name}`;
        description = truncateDescription(await translateToSpanish(description));

        let image = character.image;
        try {
            image = await normalizeCardImage(character.image);
        } catch {
            // Mantener la URL original si falla la normalización.
        }

        return {
            id: `sw-${character._id}`,
            externalId: character._id,
            name: character.name,
            description,
            category,
            level,
            image,
        };
    } catch {
        return fallbackCard(
            'sw-fallback',
            'Personaje Desconocido',
            'Un habitante de la galaxia muy, muy lejana.',
            'droid',
            fallbackUrl
        );
    }
}

async function getRandomDragonBall(fallbackUrl) {
    try {
        const response = await fetch(`${DRAGONBALL_API_URL}/characters?limit=100`);
        if (!response.ok) throw new Error('No se pudo obtener personajes de Dragon Ball');

        const data = await response.json();
        const characters = data.items;
        if (!characters || characters.length === 0) throw new Error('Sin personajes disponibles');

        const character = characters[Math.floor(Math.random() * characters.length)];
        const category = categorizeDragonBall(character.race);
        const description = truncateDescription(
            character.description || `Personaje de Dragon Ball ${character.name}`
        );

        return {
            id: `db-${character.id}`,
            externalId: character.id,
            name: character.name,
            description,
            category,
            level: Math.floor(Math.random() * 10) + 1,
            image: character.image,
        };
    } catch {
        return fallbackCard(
            'db-fallback',
            'Personaje Desconocido',
            'Un guerrero del universo Dragon Ball.',
            'other',
            fallbackUrl
        );
    }
}

async function getRandomMinecraft(fallbackUrl) {
    try {
        const response = await fetch(`${MINECRAFT_API_URL}/mobs/en`);
        if (!response.ok) throw new Error('No se pudo obtener mobs de Minecraft');

        const data = await response.json();
        const mobs = data.mobs;
        if (!mobs || mobs.length === 0) throw new Error('Sin mobs disponibles');

        const mob = mobs[Math.floor(Math.random() * mobs.length)];
        const category = categorizeMinecraft(mob.type);
        const description = truncateDescription(
            await translateToSpanish(mob.description || `Mob de Minecraft ${mob.name}`)
        );

        const imageSlug = String(mob.id ?? mob.name ?? '')
            .replace(/^minecraft:/, '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '_');

        const cardSlug = String(mob.name ?? mob.id ?? '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');

        return {
            id: `mc-${cardSlug || imageSlug}`,
            externalId: mob.id,
            name: mob.name,
            description,
            category,
            level: Math.floor(Math.random() * 10) + 1,
            image: `https://mc-api.bisai.dev/v1/mobs/${imageSlug}/image.png`,
        };
    } catch {
        return fallbackCard(
            'mc-fallback',
            'Mob Desconocido',
            'Un habitante del mundo de Minecraft.',
            'passive',
            fallbackUrl
        );
    }
}

async function getRandomWitcher3(fallbackUrl) {
    try {
        const response = await fetch('/witcher3/random');
        if (!response.ok) throw new Error('No se pudo obtener personaje de The Witcher 3');

        const character = await response.json();
        if (!character || !character.name) throw new Error('Sin personajes disponibles');

        const category = character.category || 'secondary_character';
        let level = character.level;
        if (level === null || level === undefined) {
            level = Math.floor(Math.random() * 10) + 1;
        }

        const description = truncateDescription(
            character.description || `Personaje de The Witcher 3 ${character.name}`
        );

        let image = character.imageUrl || fallbackUrl;
        try {
            image = await normalizeCardImage(character.imageUrl, 512);
        } catch {
            // Mantener la URL original si falla la normalización.
        }

        return {
            id: character.id,
            externalId: character.id,
            name: character.name,
            description,
            category,
            level,
            image,
        };
    } catch {
        return fallbackCard(
            'witcher3-fallback',
            'Personaje Desconocido',
            'Un habitante del Continente en The Witcher 3.',
            'secondary_character',
            fallbackUrl
        );
    }
}

async function getRandomHarryPotter(fallbackUrl) {
    try {
        const response = await fetch('/harrypotter/random');
        if (!response.ok) throw new Error('No se pudo obtener personaje de Harry Potter');

        const character = await response.json();
        if (!character || !character.name) throw new Error('Sin personajes disponibles');

        const category = character.category || 'other';
        let level = character.level;
        if (level === null || level === undefined) {
            level = Math.floor(Math.random() * 10) + 1;
        }

        const description = truncateDescription(
            character.description || `Personaje de Harry Potter ${character.name}`
        );

        let image = character.imageUrl || fallbackUrl;
        try {
            image = await normalizeCardImage(character.imageUrl, 512);
        } catch {
            // Mantener la URL original si falla la normalización.
        }

        return {
            id: character.id,
            externalId: character.externalId || character.id,
            name: character.name,
            description,
            category,
            level,
            image,
        };
    } catch {
        return fallbackCard(
            'harrypotter-fallback',
            'Personaje Desconocido',
            'Un habitante del mundo mágico de Harry Potter.',
            'other',
            fallbackUrl
        );
    }
}

const RANDOM_FETCHERS = {
    pokemon: getRandomPokemon,
    starwars: getRandomStarWars,
    dragonball: getRandomDragonBall,
    minecraft: getRandomMinecraft,
    witcher3: getRandomWitcher3,
    harrypotter: getRandomHarryPotter,
};

export async function fetchRandomCard(type, fallbackUrl) {
    const fetcher = RANDOM_FETCHERS[type];
    if (!fetcher) {
        throw new Error(`Tipo de carta desconocido: ${type}`);
    }
    return fetcher(fallbackUrl);
}
