# INFEST CL

## Overview

InfestCL is the web platform of INFEST Chile, a gamer-community-oriented brand for events and interactive experiences. It brings together a public INFEST Chile / INFEST Night Party brand landing and events catalog, tournament bracket tools, a collectible card generator and album, a character library with a Gemini-powered chatbot, minigames, achievements/XP, and the Android INFESTCard app download.

The project is a content and tools platform: it does not provide event administration, ticketing or payments.

## Features

- Public INFEST Chile brand landing page and INFEST Night Party presence, with responsive layouts, dark theme, locally hosted event imagery, and a public events catalog.
- Interactive experiences hub at `/experiencias`.
- Single-elimination tournament bracket generator for 2 to 32 participants, with random or seeded ordering, byes for bracket sizes that are powers of two, money or item prizes (place, currency, description, amount and quantity), and an optional third-place match.
- Interactive tournament bracket with winner selection, round progression, champion and runner-up information, and third-place resolution.
- Card generator at `/cards/list` with three actions: **Obtener carta**, **Generar con IA** and **Obtener por API**. It supports uploading a custom image, a 3D reveal animation and tilt effect, and mobile-only Datos/Carta tabs. Sources include Pokémon, Star Wars, Dragon Ball, Minecraft, The Witcher 3, Harry Potter and the local base set.
- Personal card collection and album at `/album`, stored locally in the browser with IndexedDB, including collections, quantities, QR codes, and achievement/XP progression.
- Ultimate Challenge at `/roulette`: a wheel of four minigames (maze, rock-paper-scissors, space defender and trivia) with progress and achievements.
- Biblioteca at `/biblioteca`: interactive character catalog with search, filters and detail modals, plus a floating Gemini chatbot using RAG over the Witcher 3 catalog with conversation persistence and a guided character lookup flow. Collections available in the UI/API include Pokémon, Dragon Ball, Minecraft and The Witcher 3.
- Google OAuth authentication (Laravel Socialite) and a protected trophies/achievements page at `/trofeos`.
- Android app INFESTCard download page at `/app` with a direct APK download at `/app/apk`.
- Public JSON API under `/api` and OpenAPI documentation generated automatically with Scramble.
- Public API rate limiting, cache headers, and security response headers.

## Technologies

- [Laravel](https://laravel.com/) `13.39.0` (constraint `^13.17`)
- PHP `^8.3`
- [Vite](https://vite.dev/) `^8.0.0` (installed `8.3.5`)
- [Tailwind CSS](https://tailwindcss.com/) `^4.0.0` (installed `4.3.3`)
- Vanilla JavaScript modules
- [Lucide](https://lucide.dev/) `^1.71.0` for icons
- [SweetAlert2](https://sweetalert2.github.io/) `^11.26.25` for dialogs and toasts
- [qrcode](https://github.com/soldair/node-qrcode) `^1.5.4` for client-side QR codes
- IndexedDB for browser-local card collections
- [Gemini](https://ai.google.dev/) (`gemini-3.5-flash-lite` by default) for the Biblioteca chatbot and AI card generation
- [Scramble](https://scramble.dedoc.co/) `0.13.52` for OpenAPI documentation
- [Laravel Sanctum](https://laravel.com/docs/sanctum) `4.3.3`
- [Laravel Socialite](https://laravel.com/docs/socialite) `5.31.0` for Google OAuth
- PHPUnit `12.5.40` for testing

## Requirements

- PHP 8.3 or later and Composer
- Node.js and npm to install and build frontend assets
- SQLite, configured as the default database

## Installation

Clone the repository and run the setup script from the project directory:

```bash
git clone https://github.com/lucasjara/InfestCL.git
cd InfestCL
composer setup
```

The `composer setup` command installs PHP and JavaScript dependencies, creates the `.env` file from `.env.example` if it does not already exist, generates the application key, runs database migrations, and builds the frontend assets for production.

You can customize your local configuration in `.env`. Do not share this file or commit it to the repository.

## Environment

The default configuration uses `DB_CONNECTION=sqlite`. Relevant optional variables include:

- `GEMINI_API_KEY`: required for the Biblioteca chatbot and AI card generation (`POST /api/cards/generate-ai`).
- `GEMINI_MODEL`: Gemini model name; defaults to `gemini-3.5-flash-lite`.
- `GEMINI_CA_BUNDLE`: optional path to a custom CA bundle for Gemini requests.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`: Google OAuth credentials used by Laravel Socialite (`/auth/google/redirect` and `/auth/google/callback`).
- `PUBLIC_API_RATE_LIMIT` and `PUBLIC_API_CACHE_MAX_AGE`: public API throttling and cache settings.

## Local Development

Start the development processes by running:

```bash
composer run dev
```

The application will be available at [http://localhost:8000](http://localhost:8000).

To build the frontend assets for production, run:

```bash
npm run build
```

To work on frontend assets using the Vite development server, run:

```bash
npm run dev
```

## Main Pages

| Route | Description |
| --- | --- |
| `/` | Public INFEST Chile brand landing page. |
| `/experiencias` | Hub of INFEST experiences (tournaments, cards, album, Ultimate Challenge, app, achievements, Biblioteca). |
| `/tournaments/create` | Single-elimination tournament bracket generator. |
| `/tournaments/bracket` | Interactive tournament bracket viewer. |
| `/cards/list` | Card generator, preview and collection actions. |
| `/album`, `/album/{id}` | Local card collection overview and collection detail. |
| `/roulette` | Ultimate Challenge wheel with four minigames. |
| `/biblioteca` | Interactive catalog and Gemini chatbot. |
| `/apps`, `/app`, `/app/apk` | Mobile app info, INFESTCard download page and APK download. |
| `/trofeos` | Protected achievements/trophies page (requires Google login). |
| `/politica-de-privacidad` | Privacy policy. |

## API

The application exposes a public API under `/api`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/events` | Returns the public INFEST Chile and INFEST Night Party events catalog. |
| `GET` | `/api/witcher3` | Returns the full local list of The Witcher 3 characters. |
| `GET` | `/api/questions` | Returns 10 randomly selected trivia questions from the local question bank. |
| `POST` | `/api/chat` | Sends a message (and optional `collection` / `conversation_id`) to the Gemini Biblioteca chatbot and persists the conversation. |
| `POST` | `/api/tournaments` | Generates a single-elimination tournament bracket from participant, settings and prize data. |
| `POST` | `/api/cards/upload-image` | Validates and stores a user-uploaded card image on the public disk, returning its URL. |
| `POST` | `/api/cards/generate-ai` | Uses Gemini to generate a card description and category from the card name, optionally returning an AI-generated image, level and stats. |

API requests can be reviewed through the generated OpenAPI interface:

- Documentation UI: [http://localhost:8000/docs/api](http://localhost:8000/docs/api)
- OpenAPI JSON: [http://localhost:8000/docs/api.json](http://localhost:8000/docs/api.json)

## Cards

The card generator lives at `/cards/list`. The main **Obtener carta** button reads the card name: if it matches a supported source name (for example `pokemon`, `starwars`, `dragonball`, `minecraft`, `witcher3` or `harrypotter`) it fetches a random card from that source; any other name generates a card from the local base set. The **Obtener por API** button opens a modal where you choose one or more available sources and generates a card from a randomly selected one. The **Generar con IA** button asks the AI endpoint to complete the description, category, level and optional image for the current card name.

| Name typed | Internal type | Source |
| --- | --- | --- |
| `pokemon` | `pokemon` | PokeAPI |
| `starwars` | `starwars` | Star Wars Databank |
| `dragonball` | `dragonball` | Dragon Ball API |
| `minecraft` | `minecraft` | MC-Craft + translation |
| `witcher3` | `witcher3` | Local set `resources/data/witcher3.php` via `GET /witcher3/random` |
| `harrypotter` | `harrypotter` | Local set `resources/data/harrypotter.php` via `GET /harrypotter/random` |
| any other text | `default` | Local base set |
| uploaded image | `personal` | User-provided image |

Users can upload their own image and adjust its zoom/position for a personal card. Generated cards show a 3D reveal animation and tilt effect on fine-pointer devices, and on mobile the generator presents Datos/Carta tabs and switches to Carta after a successful generation.

Cards can be added to a collection, which is persisted in the browser via IndexedDB. The album at `/album` displays collections with type/category filters, quantities, and QR codes. Achievements and XP are recorded server-side through `POST /achievements/events` for authenticated users.

## Testing

Run the PHP test suite from the project root directory:

```bash
composer test
```

The PHPUnit configuration (`phpunit.xml`) uses an in-memory SQLite database (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`) for testing.

Run the JavaScript unit tests for the roulette games and album services with:

```bash
npm test
```

To verify the production frontend build:

```bash
npm run build
```

## Author

**Lucas Jara** — [GitHub](https://github.com/lucasjara)

## License

This project is licensed under the MIT License. See the [LICENSE](https://github.com/lucasjara/InfestCL/blob/main/LICENSE) file for more information.
