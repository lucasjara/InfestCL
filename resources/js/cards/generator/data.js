export const POKEAPI_URL = 'https://pokeapi.co/api/v2';
export const DRAGONBALL_API_URL = 'https://dragonball-api.com/api';
export const MINECRAFT_API_URL = 'https://api.mc-craft.com';

export const DEFAULT_CATEGORIES = {
    magic: { label: 'MAGIA', color: '#8b5cf6' },
    fire: { label: 'FUEGO', color: '#ef4444' },
    water: { label: 'AGUA', color: '#0ea5e9' },
    nature: { label: 'NATURALEZA', color: '#22c55e' },
    dark: { label: 'OSCURIDAD', color: '#64748b' },
};

export const POKEMON_CATEGORIES = {
    normal: 'NORMAL',
    fire: 'FUEGO',
    water: 'AGUA',
    electric: 'ELÉCTRICO',
    grass: 'PLANTA',
    ice: 'HIELO',
    fighting: 'LUCHA',
    poison: 'VENENO',
    ground: 'TIERRA',
    flying: 'VOLADOR',
    psychic: 'PSÍQUICO',
    bug: 'BICHO',
    rock: 'ROCA',
    ghost: 'FANTASMA',
    dragon: 'DRAGÓN',
    steel: 'ACERO',
    fairy: 'HADA',
};

export const POKEMON_CATEGORY_COLORS = {
    normal: '#a8a29e',
    fire: '#ef4444',
    water: '#0ea5e9',
    electric: '#eab308',
    grass: '#22c55e',
    ice: '#67e8f9',
    fighting: '#dc2626',
    poison: '#a855f7',
    ground: '#d97706',
    flying: '#818cf8',
    psychic: '#ec4899',
    bug: '#84cc16',
    rock: '#a16207',
    ghost: '#7c3aed',
    dragon: '#4f46e5',
    steel: '#94a3b8',
    fairy: '#f472b6',
};

export const STARWARS_CATEGORIES = {
    jedi: { label: 'JEDI', color: '#0ea5e9' },
    sith: { label: 'SITH', color: '#ef4444' },
    bounty_hunter: { label: 'CAZARECOMPENSAS', color: '#22c55e' },
    imperial: { label: 'IMPERIAL', color: '#64748b' },
    rebel: { label: 'REBELDE', color: '#f59e0b' },
    droid: { label: 'DROIDE', color: '#eab308' },
};

export const DRAGONBALL_CATEGORIES = {
    saiyan: { label: 'SAIYAN', color: '#eab308' },
    namekian: { label: 'NAMEKIANO', color: '#22c55e' },
    human: { label: 'HUMANO', color: '#0ea5e9' },
    majin: { label: 'MAJIN', color: '#f472b6' },
    frieza_race: { label: 'RAZA DE FREEZER', color: '#a855f7' },
    android: { label: 'ANDRÓIDE', color: '#64748b' },
    god: { label: 'DIOS', color: '#4f46e5' },
    angel: { label: 'ÁNGEL', color: '#67e8f9' },
    evil: { label: 'MALIGNO', color: '#dc2626' },
    nucleico: { label: 'NUCLÉICO', color: '#84cc16' },
    other: { label: 'OTRO', color: '#94a3b8' },
};

export const MINECRAFT_CATEGORIES = {
    passive: { label: 'PASIVO', color: '#22c55e' },
    neutral: { label: 'NEUTRAL', color: '#eab308' },
    hostile: { label: 'HOSTIL', color: '#ef4444' },
    boss: { label: 'JEFE', color: '#a855f7' },
};

export const WITCHER3_CATEGORIES = {
    witcher: { label: 'BRUJO', color: '#eab308' },
    main_character: { label: 'PRINCIPAL', color: '#a855f7' },
    secondary_character: { label: 'SECUNDARIO', color: '#0ea5e9' },
    sorceress: { label: 'HECHICERA', color: '#ec4899' },
    monster: { label: 'MONSTRUO', color: '#ef4444' },
    antagonist: { label: 'ANTAGONISTA', color: '#dc2626' },
    noble: { label: 'NOBLE', color: '#f59e0b' },
    soldier: { label: 'SOLDADO', color: '#64748b' },
    merchant: { label: 'MERCADER', color: '#22c55e' },
};

export const HARRYPOTTER_CATEGORIES = {
    gryffindor: { label: 'GRYFFINDOR', color: '#ae0001' },
    slytherin: { label: 'SLYTHERIN', color: '#2a623d' },
    ravenclaw: { label: 'RAVENCLAW', color: '#222f5b' },
    hufflepuff: { label: 'HUFFLEPUFF', color: '#ecb939' },
    other: { label: 'OTRO', color: '#94a3b8' },
};

export const CATEGORY_CONFIG = {
    default: {
        categories: DEFAULT_CATEGORIES,
        colors: null,
    },
    pokemon: {
        categories: POKEMON_CATEGORIES,
        colors: POKEMON_CATEGORY_COLORS,
    },
    starwars: {
        categories: STARWARS_CATEGORIES,
        colors: null,
    },
    dragonball: {
        categories: DRAGONBALL_CATEGORIES,
        colors: null,
    },
    minecraft: {
        categories: MINECRAFT_CATEGORIES,
        colors: null,
    },
    witcher3: {
        categories: WITCHER3_CATEGORIES,
        colors: null,
    },
    harrypotter: {
        categories: HARRYPOTTER_CATEGORIES,
        colors: null,
    },
};

export const API_TYPES = [
    'pokemon',
    'starwars',
    'dragonball',
    'minecraft',
    'witcher3',
    'harrypotter',
];

export const API_CHECK_ENDPOINTS = {
    pokemon: 'https://pokeapi.co/api/v2/pokemon/1',
    starwars: 'https://starwars-databank-server.onrender.com/api/v1/characters?page=1&limit=1',
    dragonball: 'https://dragonball-api.com/api/characters?limit=1',
    minecraft: 'https://api.mc-craft.com/mobs/en',
    witcher3: '/witcher3/random',
    harrypotter: '/harrypotter/random',
};

export const RANDOM_CARDS = [
    {
        id: 'default-dragon-astral',
        name: 'Dragón Astral',
        description: 'Una criatura ancestral que domina la energía de las estrellas.',
        category: 'magic',
        image: 'dragon-astral.webp',
    },
    {
        id: 'default-phenix-carmesi',
        name: 'Fénix Carmesí',
        description: 'Renace de sus cenizas y transforma todo a su alrededor en llamas.',
        category: 'fire',
        image: 'fenix.webp',
    },
    {
        id: 'default-leviatan-azul',
        name: 'Leviatán Azul',
        description: 'Una bestia marina capaz de controlar las corrientes oceánicas.',
        category: 'water',
        image: 'leviathan.webp',
    },
    {
        id: 'default-guardian-bosque',
        name: 'Guardián del Bosque',
        description: 'Protector de la naturaleza que obtiene su fuerza de los árboles.',
        category: 'nature',
        image: 'guardian.webp',
    },
    {
        id: 'default-sombraeterna',
        name: 'Sombra Eterna',
        description: 'Una entidad misteriosa que habita entre las sombras.',
        category: 'dark',
        image: 'shadow.webp',
    },
];

const DRAGONBALL_RACE_CATEGORIES = {
    saiyan: 'saiyan',
    namekian: 'namekian',
    human: 'human',
    majin: 'majin',
    'frieza race': 'frieza_race',
    android: 'android',
    'jiren race': 'other',
    god: 'god',
    angel: 'angel',
    evil: 'evil',
    nucleico: 'nucleico',
    'nucleico benigno': 'nucleico',
    unknown: 'other',
};

export function categorizeStarWars(name) {
    const normalized = String(name ?? '').toLowerCase();

    if (normalized.includes('vader') || normalized.includes('sidious') || normalized.includes('emperor') || normalized.includes('sith')) return 'sith';
    if (normalized.includes('luke') || normalized.includes('yoda') || normalized.includes('skywalker') || normalized.includes('obi-wan') || normalized.includes('jedi')) return 'jedi';
    if (normalized.includes('fett') || normalized.includes('boba') || normalized.includes('assassin') || normalized.includes('hunter')) return 'bounty_hunter';
    if (normalized.includes('trooper') || normalized.includes('imperial') || normalized.includes('empire') || normalized.includes('storm') || normalized.includes('officer')) return 'imperial';
    if (normalized.includes('leia') || normalized.includes('organa') || normalized.includes('rebel') || normalized.includes('alliance')) return 'rebel';
    return 'droid';
}

export function categorizeDragonBall(race) {
    const key = String(race ?? '').trim().toLowerCase();
    return DRAGONBALL_RACE_CATEGORIES[key] ?? 'other';
}

export function categorizeMinecraft(type) {
    const key = String(type ?? '').trim().toLowerCase();
    return MINECRAFT_CATEGORIES[key] ? key : 'passive';
}

export function getCategoryConfig(type) {
    return CATEGORY_CONFIG[type] ?? CATEGORY_CONFIG.default;
}

export function getCategoryOptions(type) {
    const { categories } = getCategoryConfig(type);

    return Object.entries(categories).map(([value, entry]) => ({
        value,
        label: typeof entry === 'string' ? entry : entry.label,
    }));
}

export function resolveCategory(type, key) {
    const { categories, colors } = getCategoryConfig(type);
    const entry = categories[key];

    if (typeof entry === 'string') {
        return {
            label: entry,
            color: colors?.[key] ?? '#8b5cf6',
        };
    }

    if (entry) {
        return {
            label: entry.label,
            color: entry.color,
        };
    }

    return {
        label: String(key ?? '').toUpperCase(),
        color: colors?.[key] ?? '#8b5cf6',
    };
}
