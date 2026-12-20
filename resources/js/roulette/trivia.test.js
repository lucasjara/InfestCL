import assert from 'node:assert/strict';
import test from 'node:test';

import {
    createTriviaAnswerButton,
    createTriviaGame,
    fetchTriviaQuestions,
    getProgressiveFallbackQuestions,
    normalizeExternalQuestions,
    resolveTriviaAnswer,
    selectFiveProgressiveQuestions,
} from './trivia.js';

test('trivia fallback provides five progressive questions', () => {
    const questions = getProgressiveFallbackQuestions();

    assert.equal(questions.length, 5);
    assert.equal(questions[0].difficulty, 'easy');
    assert.equal(questions[4].difficulty, 'hard');
});

test('trivia game wins with three correct answers', () => {
    const game = createTriviaGame();
    game.questions = getProgressiveFallbackQuestions();
    game.answered = false;

    resolveTriviaAnswer(game, game.questions[0].correctAnswer);
    game.answered = false;
    game.currentIndex = 1;
    resolveTriviaAnswer(game, game.questions[1].correctAnswer);
    game.answered = false;
    game.currentIndex = 2;
    resolveTriviaAnswer(game, game.questions[2].correctAnswer);

    assert.equal(game.correctAnswers, 3);
});

test('trivia selection always returns five questions', () => {
    const questions = getProgressiveFallbackQuestions();
    const selected = selectFiveProgressiveQuestions(questions);

    assert.equal(selected.length, 5);
});

test('trivia fallback avoids recently seen questions when the pool allows it', () => {
    const firstRound = getProgressiveFallbackQuestions();
    const firstRoundTexts = firstRound.map((question) => question.question);
    const secondRound = getProgressiveFallbackQuestions(firstRoundTexts);
    const secondRoundTexts = secondRound.map((question) => question.question);

    assert.equal(secondRound.length, 5);
    assert.equal(secondRoundTexts.some((text) => firstRoundTexts.includes(text)), false);
});

test('trivia normalization flattens nested API groups', () => {
    const nested = [[
        {
            question: 'Nested question?',
            difficulty: 'easy',
            category: 'Videojuegos',
            correct_answer: 'Yes',
            incorrect_answers: ['No', 'Maybe', 'Later'],
        },
    ]];

    const normalized = normalizeExternalQuestions(nested);

    assert.equal(normalized.length, 1);
    assert.equal(normalized[0].question, 'Nested question?');
    assert.equal(normalized[0].correctAnswer, 'Yes');
    assert.equal(normalized[0].answers.length, 4);
});

test('trivia answer buttons are built with text nodes only', () => {
    const fakeDocument = {
        createElement(tag) {
            return {
                tag,
                children: [],
                dataset: {},
                appendChild(child) {
                    this.children.push(child);
                },
            };
        },
        createTextNode(text) {
            return { text };
        },
    };
    const unsafeAnswer = '<img src=x onerror=alert(1)>';

    const button = createTriviaAnswerButton(fakeDocument, unsafeAnswer, 2);

    assert.equal(button.tag, 'button');
    assert.equal(button.dataset.triviaAnswer, unsafeAnswer);
    assert.equal(button.innerHTML, undefined);
    assert.equal(button.children[0].textContent, 'C');
    assert.deepEqual(button.children[1], { text: unsafeAnswer });
});

test('trivia API failure uses the local fallback', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
        throw new Error('network unavailable');
    };

    try {
        const questions = await fetchTriviaQuestions();
        assert.equal(questions.length, 5);
        assert.equal(questions.every((question) => question.correctAnswer), true);
    } finally {
        globalThis.fetch = originalFetch;
    }
});

test('trivia API uses the configured site URL', async () => {
    const originalFetch = globalThis.fetch;
    let requestedUrl = null;
    globalThis.fetch = async (url) => {
        requestedUrl = url;
        throw new Error('network unavailable');
    };

    try {
        await fetchTriviaQuestions('https://example.test/infest/api/questions');
        assert.equal(requestedUrl, 'https://example.test/infest/api/questions');
    } finally {
        globalThis.fetch = originalFetch;
    }
});
