import assert from 'node:assert/strict';
import test from 'node:test';

import {
    createRouletteState,
    getGlobalElapsedSeconds,
    hydrateRouletteState,
    recordChallengeOutcome,
    registerChallengeAttempt,
    resetRouletteState,
    selectPendingChallenge,
    serializeRouletteState,
    startGlobalTimer,
    stopGlobalTimer,
} from './state.js';

test('selection includes attempted challenges while they remain incomplete', () => {
    const state = createRouletteState();
    state.challenges[0].attempts = 2;
    state.challenges[1].completed = true;

    const selected = selectPendingChallenge(state.challenges);

    assert.equal(selected.completed, false);
    assert.notEqual(selected.id, state.challenges[1].id);
});

test('selection returns null when all challenges are completed', () => {
    const state = createRouletteState();
    state.challenges.forEach((challenge) => {
        challenge.completed = true;
    });

    assert.equal(selectPendingChallenge(state.challenges), null);
});

test('global timer accumulates only active elapsed game time', () => {
    const state = createRouletteState();
    startGlobalTimer(state, 1000);

    assert.equal(stopGlobalTimer(state, 1250), 0.25);
    assert.equal(getGlobalElapsedSeconds(state, 2000), 0.25);

    startGlobalTimer(state, 3000);
    assert.equal(stopGlobalTimer(state, 3250), 0.5);
    assert.equal(getGlobalElapsedSeconds(state, 4000), 0.5);
});

test('victory records an attempt and completion once', () => {
    const state = createRouletteState();
    registerChallengeAttempt(state, 'maze');
    const record = recordChallengeOutcome(
        state,
        'maze',
        'victory',
        { attemptNumber: 1, score: 20, timeUsedSeconds: 12 },
        1000,
    );

    assert.equal(record.result, 'victory');
    assert.equal(state.challenges.find((challenge) => challenge.id === 'maze').completed, true);
    assert.equal(state.history.length, 1);
    assert.equal(state.history[0].attemptNumber, 1);
});

test('defeat and abandonment do not complete challenges', () => {
    const state = createRouletteState();

    registerChallengeAttempt(state, 'maze');
    recordChallengeOutcome(state, 'maze', 'defeat', { attemptNumber: 1 });
    assert.equal(state.challenges.find((challenge) => challenge.id === 'maze').completed, false);

    recordChallengeOutcome(state, 'maze', 'abandonment', { attemptNumber: 2 });
    assert.equal(state.challenges.find((challenge) => challenge.id === 'maze').completed, false);

    state.challenges
        .filter((challenge) => challenge.id !== 'maze')
        .forEach((challenge) => {
            challenge.completed = true;
        });
    assert.equal(selectPendingChallenge(state.challenges).id, 'maze');
});

test('reload-style reset creates a fresh in-memory state', () => {
    const state = createRouletteState();
    registerChallengeAttempt(state, 'trivia');

    const resetState = resetRouletteState();

    assert.equal(resetState.history.length, 0);
    assert.equal(resetState.globalElapsedSeconds, 0);
    assert.equal(resetState.challenges.every((challenge) => challenge.attempts === 0), true);
});

test('first victory is recorded only once for a challenge', () => {
    const state = createRouletteState();

    const firstVictory = recordChallengeOutcome(state, 'maze', 'victory', { attemptNumber: 1 });
    const secondVictory = recordChallengeOutcome(state, 'maze', 'victory', { attemptNumber: 2 });

    assert.equal(firstVictory.firstVictory, true);
    assert.equal(secondVictory.firstVictory, false);
});

test('INFEST MASTER unlocks after all four challenges are completed', () => {
    const state = createRouletteState();
    startGlobalTimer(state, 0);

    state.challenges.forEach((challenge) => {
        recordChallengeOutcome(state, challenge.id, 'victory', { attemptNumber: 1 });
    });

    assert.equal(state.infestMasterUnlocked, true);
    assert.equal(state.speedMasterUnlocked, true);
});

test('INFEST Speed Master stays locked when the accumulated time exceeds two minutes', () => {
    const state = createRouletteState();
    startGlobalTimer(state, 0);

    state.challenges.forEach((challenge, index) => {
        stopGlobalTimer(state, 31_000 * (index + 1));
        recordChallengeOutcome(state, challenge.id, 'victory', { attemptNumber: 1 });
        if (index < state.challenges.length - 1) {
            startGlobalTimer(state, 31_000 * (index + 1));
        }
    });

    assert.equal(state.infestMasterUnlocked, true);
    assert.equal(state.speedMasterUnlocked, false);
});

test('achievement events are only sent on unlock transitions', () => {
    const originalNotify = globalThis.notifyAchievement;
    const notified = [];
    globalThis.notifyAchievement = (event) => notified.push(event);

    try {
        const state = createRouletteState();
        startGlobalTimer(state, 0);
        stopGlobalTimer(state, 121_000);

        state.challenges.forEach((challenge) => {
            recordChallengeOutcome(state, challenge.id, 'victory', { attemptNumber: 1 });
        });
        recordChallengeOutcome(state, 'maze', 'defeat', { attemptNumber: 2 });

        assert.deepEqual(notified, ['ultimate_challenge_completed']);
        assert.equal(state.speedMasterUnlocked, false);

        notified.length = 0;
        const fastState = createRouletteState();
        startGlobalTimer(fastState, 0);
        stopGlobalTimer(fastState, 61_000);
        fastState.challenges.forEach((challenge) => {
            recordChallengeOutcome(fastState, challenge.id, 'victory', { attemptNumber: 1 });
        });

        assert.deepEqual(notified, ['ultimate_challenge_completed', 'speed_run_completed']);
        assert.equal(fastState.speedMasterUnlocked, true);
    } finally {
        globalThis.notifyAchievement = originalNotify;
    }
});

test('roulette state serialization round-trips progress', () => {
    const state = createRouletteState();
    state.challenges[2].attempts = 3;
    state.challenges[2].completed = true;
    state.challenges[2].firstVictory = true;
    state.globalElapsedSeconds = 42.5;
    state.history.push({
        challengeId: 'trivia',
        attemptNumber: 3,
        result: 'victory',
        timeUsedSeconds: 20,
        score: 3,
        completedAt: new Date(0).toISOString(),
        firstVictory: true,
    });
    state.soundEnabled = false;
    state.infestMasterUnlocked = true;

    const restored = hydrateRouletteState(JSON.parse(JSON.stringify(serializeRouletteState(state))));

    assert.equal(restored.challenges[2].attempts, 3);
    assert.equal(restored.challenges[2].completed, true);
    assert.equal(restored.challenges[2].firstVictory, true);
    assert.equal(restored.challenges[0].completed, false);
    assert.equal(restored.globalElapsedSeconds, 42.5);
    assert.equal(restored.history.length, 1);
    assert.equal(restored.history[0].challengeId, 'trivia');
    assert.equal(restored.soundEnabled, false);
    assert.equal(restored.infestMasterUnlocked, true);
});

test('roulette state hydration ignores invalid saved data', () => {
    const restored = hydrateRouletteState({
        challenges: [{ id: 'unknown', attempts: 99, completed: true }, { id: 'trivia', attempts: -2, completed: 1 }],
        globalElapsedSeconds: -5,
        history: 'invalid',
        soundEnabled: false,
    });

    assert.equal(restored.challenges.length, 4);
    assert.equal(restored.challenges.every((challenge) => challenge.id !== 'unknown'), true);
    assert.equal(restored.challenges.find((challenge) => challenge.id === 'trivia').attempts, 0);
    assert.equal(restored.challenges.find((challenge) => challenge.id === 'trivia').completed, true);
    assert.equal(restored.globalElapsedSeconds, 0);
    assert.deepEqual(restored.history, []);
    assert.equal(restored.soundEnabled, false);
});
