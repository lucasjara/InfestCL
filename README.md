# INFEST CL

INFEST Chile organizes and promotes events and parties. Through INFEST Night Party, it delivers nightlife experiences, helping visitors discover upcoming events and stay connected with the brand.

## Features

- Public event and brand landing page with responsive layouts, dark mode, and locally hosted event imagery.
- Tournament creator for single-elimination competitions with support for:
  - 2 to 32 participants.
  - Random or seeded participant order.
  - Byes for bracket sizes that are powers of two.
  - Money or item prizes, including place, currency, description, amount, and quantity.
  - An optional match for third place.
- Interactive tournament bracket with winner selection, round progression, champion and runner-up information, and third-place resolution.
- Public JSON API for the INFEST events catalog and tournament bracket generation.
- OpenAPI documentation generated automatically with Scramble.
- API rate limiting, public cache headers, and security response headers.
- Card generator with a 3D reveal animation and per-type artwork, supporting Pokémon, Star Wars, Dragon Ball, Minecraft, The Witcher 3, and Harry Potter (plus the base set and custom uploads).
- Personal card collection stored locally in the browser (IndexedDB), with albums, quantities, QR codes, and achievement/XP progression.
- Biblioteca: interactive catalog of Pokémon, Dragon Ball, Minecraft, The Witcher 3 and Harry Potter characters, with search, filters and detail modals.
- Chatbot (Gemini) on the Biblioteca: floating widget with RAG over the Witcher 3 catalog, collection scoping, conversation persistence in MariaDB, and guided character lookup flow.

## Technologies

- [Laravel](https://laravel.com/) `13.39.0`
- PHP `^8.3`
- [Vite](https://vite.dev/) `^8.0.0`
- [Tailwind CSS](https://tailwindcss.com/) `^4.0.0`
- [Scramble](https://scramble.dedoc.co/) `0.13.52` for OpenAPI documentation
- [Laravel Sanctum](https://laravel.com/docs/sanctum) `4.3.3`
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

For the Biblioteca chatbot, set `GEMINI_API_KEY` and optionally `GEMINI_MODEL` (default `gemini-3.5-flash-lite`) in `.env`.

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

## API

The application exposes a small public API under `/api`:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/events` | Returns the public INFEST and INFEST Night Party events catalog. |
| `GET` | `/api/witcher3` | Returns the full list of The Witcher 3 characters (local set). |
| `POST` | `/api/tournaments` | Generates a single-elimination tournament bracket from participant and prize data. |

API requests can be reviewed through the generated OpenAPI interface:

- Documentation UI: [http://localhost:8000/docs/api](http://localhost:8000/docs/api)
- OpenAPI JSON: [http://localhost:8000/docs/api.json](http://localhost:8000/docs/api.json)

## Cards

The card generator lives at `/cards/list`. Type the source name into the card name field (or pick one in the "Obtener desde API" dialog) to generate a random card:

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

Cards can be added to a collection, which is persisted in the browser via IndexedDB. The album at `/album` displays collections with type/category filters, quantities, and QR codes. Achievements and XP are recorded server-side through `/achievements/events`.

## Testing

Run the PHP test suite from the project root directory:

```bash
composer test
```

The PHPUnit configuration uses an in-memory SQLite database for testing.

Run the JavaScript unit tests (roulette and album services) with:

```bash
npm test
```

## Author

**Lucas Jara** — [GitHub](https://github.com/lucasjara)

## License

This project is licensed under the MIT License. See the [LICENSE](https://github.com/lucasjara/InfestCL/blob/main/LICENSE) file for more information.