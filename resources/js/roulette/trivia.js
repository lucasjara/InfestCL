export const TRIVIA_TIME_LIMIT_SECONDS = 30;
export const TRIVIA_QUESTION_COUNT = 5;
export const TRIVIA_RECENT_STORAGE_KEY = 'infest.trivia.recent';

const fallbackQuestions = [
    { question: '¿Qué compañía creó el videojuego Super Mario Bros?', difficulty: 'easy', category: 'Videojuegos', answers: ['Nintendo', 'Sega', 'Atari', 'Sony'], correctAnswer: 'Nintendo' },
    { question: '¿Qué lenguaje usa Laravel como base?', difficulty: 'easy', category: 'Tecnología', answers: ['PHP', 'Python', 'Java', 'Ruby'], correctAnswer: 'PHP' },
    { question: '¿Cómo se llama el personaje principal de The Legend of Zelda?', difficulty: 'easy', category: 'Videojuegos', answers: ['Link', 'Zelda', 'Ganondorf', 'Epona'], correctAnswer: 'Link' },
    { question: '¿Cuántos bits tiene un byte?', difficulty: 'easy', category: 'Tecnología', answers: ['8', '4', '16', '32'], correctAnswer: '8' },
    { question: '¿De qué color es el personaje principal de Minecraft?', difficulty: 'easy', category: 'Videojuegos', answers: ['Verde', 'Rojo', 'Azul', 'Amarillo'], correctAnswer: 'Verde' },
    { question: '¿Qué estructura se usa para consultas de datos en bases relacionales?', difficulty: 'medium', category: 'Tecnología', answers: ['SQL', 'HTML', 'XML', 'JSON'], correctAnswer: 'SQL' },
    { question: '¿En qué año fue lanzado originalmente Minecraft?', difficulty: 'medium', category: 'Videojuegos', answers: ['2011', '2009', '2010', '2013'], correctAnswer: '2011' },
    { question: '¿Qué empresa desarrolló originalmente la saga Pokémon?', difficulty: 'medium', category: 'Videojuegos', answers: ['Game Freak', 'Nintendo', 'Capcom', 'Square Enix'], correctAnswer: 'Game Freak' },
    { question: '¿Qué significa la sigla HTTP?', difficulty: 'medium', category: 'Tecnología', answers: ['HyperText Transfer Protocol', 'High Transfer Text Process', 'Hyperlink Text Transmission Protocol', 'Host Transfer Text Protocol'], correctAnswer: 'HyperText Transfer Protocol' },
    { question: '¿Cuál es la región donde transcurren Pokémon Rojo y Azul?', difficulty: 'medium', category: 'Videojuegos', answers: ['Kanto', 'Johto', 'Hoenn', 'Sinnoh'], correctAnswer: 'Kanto' },
    { question: '¿Qué algoritmo clásico fue publicado por Edsger Dijkstra?', difficulty: 'hard', category: 'Tecnología', answers: ['Ruta más corta', 'Burbuja', 'RSA', 'Diffie-Hellman'], correctAnswer: 'Ruta más corta' },
    { question: '¿Qué videojuego fue el primero de la saga Resident Evil?', difficulty: 'hard', category: 'Videojuegos', answers: ['Resident Evil (1996)', 'Resident Evil 2', 'Resident Evil 3: Nemesis', 'Resident Evil Code: Veronica'], correctAnswer: 'Resident Evil (1996)' },
    { question: '¿Qué consola fue la sucesora directa de la Super Nintendo?', difficulty: 'hard', category: 'Videojuegos', answers: ['Nintendo 64', 'GameCube', 'Game Boy Advance', 'Nintendo DS'], correctAnswer: 'Nintendo 64' },
    { question: '¿Qué protocolo seguro se apoya en TLS para la navegación web?', difficulty: 'hard', category: 'Tecnología', answers: ['HTTPS', 'FTP', 'SSH', 'SMTP'], correctAnswer: 'HTTPS' },
    { question: '¿Qué desarrolladora creó la saga Dark Souls?', difficulty: 'hard', category: 'Videojuegos', answers: ['FromSoftware', 'Capcom', 'Konami', 'Bethesda'], correctAnswer: 'FromSoftware' },
];

export function createTriviaGame() {
    return {
        questions: [],
        currentIndex: 0,
        correctAnswers: 0,
        incorrectAnswers: 0,
        answered: false,
        finished: false,
    };
}

export function shuffleItems(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled;
}

function chooseFiveProgressiveQuestions(questions, recentlySeen = []) {
    if (!Array.isArray(questions)) {
        return [];
    }

    const recent = new Set(recentlySeen);
    const fresh = questions.filter((question) => question?.question && !recent.has(question.question));
    const pool = fresh.length >= TRIVIA_QUESTION_COUNT ? fresh : questions;
    const grouped = {
        easy: shuffleItems(pool.filter((question) => question.difficulty === 'easy')),
        medium: shuffleItems(pool.filter((question) => question.difficulty === 'medium')),
        hard: shuffleItems(pool.filter((question) => question.difficulty === 'hard')),
    };

    const selected = [
        grouped.easy[0],
        grouped.easy[1] ?? grouped.medium[0],
        grouped.medium[0] ?? grouped.easy[1],
        grouped.hard[0] ?? grouped.medium[1],
        grouped.hard[1] ?? grouped.medium[2] ?? grouped.easy[2],
    ].filter(Boolean);

    if (selected.length < TRIVIA_QUESTION_COUNT) {
        shuffleItems(pool).forEach((question) => {
            if (selected.length < TRIVIA_QUESTION_COUNT && !selected.includes(question)) {
                selected.push(question);
            }
        });
    }

    return selected.slice(0, TRIVIA_QUESTION_COUNT);
}

export function getProgressiveFallbackQuestions(recentlySeen = []) {
    const pool = fallbackQuestions.map((question) => ({
        ...question,
        answers: shuffleItems(question.answers),
    }));

    return chooseFiveProgressiveQuestions(pool, recentlySeen);
}

export function normalizeExternalQuestions(items) {
    return (Array.isArray(items) ? items : [])
        .flatMap((item) => (Array.isArray(item) ? item : [item]))
        .filter((item) => item?.question && item?.correct_answer && Array.isArray(item?.incorrect_answers))
        .filter((item) => item.incorrect_answers.length === 3)
        .map((item) => ({
            question: decodeHtmlEntities(item.question),
            difficulty: item.difficulty,
            category: item.category ?? '',
            answers: shuffleItems([
                decodeHtmlEntities(item.correct_answer),
                ...item.incorrect_answers.map(decodeHtmlEntities),
            ]),
            correctAnswer: decodeHtmlEntities(item.correct_answer),
        }));
}

function decodeHtmlEntities(value) {
    if (typeof value !== 'string') {
        return '';
    }
    if (typeof document === 'undefined') {
        return value;
    }

    const textarea = document.createElement('textarea');
    textarea.innerHTML = value;
    return textarea.value;
}

export function selectFiveProgressiveQuestions(questions, recentlySeen = []) {
    const selected = chooseFiveProgressiveQuestions(questions, recentlySeen);
    if (selected.length === TRIVIA_QUESTION_COUNT) {
        return selected;
    }

    return getProgressiveFallbackQuestions(recentlySeen);
}

export function getRecentlySeenQuestions(storage = globalThis.sessionStorage) {
    try {
        const raw = storage?.getItem(TRIVIA_RECENT_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed)
            ? parsed.filter((item) => typeof item === 'string')
            : [];
    } catch {
        return [];
    }
}

export function rememberTriviaQuestions(questions, storage = globalThis.sessionStorage) {
    try {
        const recent = questions
            .map((question) => question?.question)
            .filter((question) => typeof question === 'string');

        storage?.setItem(TRIVIA_RECENT_STORAGE_KEY, JSON.stringify(recent));
    } catch {
        // sessionStorage can be unavailable in private contexts.
    }
}

export async function fetchTriviaQuestions(apiUrl = '/api/questions', options = {}) {
    const { signal, recentlySeen = [] } = options;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const abortFromCaller = () => controller.abort();

    if (signal) {
        if (signal.aborted) {
            controller.abort();
        } else {
            signal.addEventListener('abort', abortFromCaller, { once: true });
        }
    }

    try {
        const response = await fetch(
            apiUrl,
            { signal: controller.signal },
        );
        if (!response.ok) {
            return getProgressiveFallbackQuestions(recentlySeen);
        }
        const payload = await response.json();
        if (payload.response_code !== 0 || !Array.isArray(payload.results)) {
            return getProgressiveFallbackQuestions(recentlySeen);
        }
        const normalized = normalizeExternalQuestions(payload.results);
        return selectFiveProgressiveQuestions(normalized, recentlySeen);
    } catch {
        return getProgressiveFallbackQuestions(recentlySeen);
    } finally {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', abortFromCaller);
    }
}

export function createTriviaAnswerButton(documentRef, answer, index) {
    const button = documentRef.createElement('button');
    button.type = 'button';
    button.className = 'trivia-answer';
    button.dataset.triviaAnswer = answer;

    const key = documentRef.createElement('span');
    key.textContent = String.fromCharCode(65 + index);
    button.appendChild(key);
    button.appendChild(documentRef.createTextNode(String(answer)));

    return button;
}

export function resolveTriviaAnswer(game, selectedAnswer) {
    if (game.finished || game.answered) {
        return null;
    }
    game.answered = true;
    const question = game.questions[game.currentIndex];
    const correct = selectedAnswer === question.correctAnswer;
    if (correct) {
        game.correctAnswers += 1;
    } else {
        game.incorrectAnswers += 1;
    }
    return { correct, correctAnswer: question.correctAnswer };
}
