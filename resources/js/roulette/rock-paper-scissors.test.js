import assert from 'node:assert/strict';
import test from 'node:test';

import {
    chooseComputerMove,
    createRockPaperScissorsGame,
    getComputerChoice,
    getCounterChoice,
    getMostUsedChoice,
    playRockPaperScissorsRound,
    playRockPaperScissorsTimeout,
    resolveRockPaperScissors,
    setRockPaperScissorsDifficulty,
} from './rock-paper-scissors.js';

test('rock beats scissors, paper beats rock and scissors beats paper', () => {
    assert.equal(resolveRockPaperScissors('rock', 'scissors'), 'victory');
    assert.equal(resolveRockPaperScissors('paper', 'rock'), 'victory');
    assert.equal(resolveRockPaperScissors('scissors', 'paper'), 'victory');
});

test('equal choices are ties', () => {
    assert.equal(resolveRockPaperScissors('paper', 'paper'), 'tie');
});

test('computer choice stays within the supported choices', () => {
    assert.equal(getComputerChoice(() => 0), 'rock');
    assert.equal(getComputerChoice(() => 0.99), 'scissors');
});

test('two player victories finish the game as victory', () => {
    const game = createRockPaperScissorsGame();
    playRockPaperScissorsRound(game, 'rock', 'scissors');
    game.locked = false;
    const result = playRockPaperScissorsRound(game, 'paper', 'rock');

    assert.equal(result.outcome, 'victory');
    assert.equal(game.playerWins, 2);
});

test('two computer victories finish the game as defeat', () => {
    const game = createRockPaperScissorsGame();
    playRockPaperScissorsRound(game, 'rock', 'paper');
    game.locked = false;
    const result = playRockPaperScissorsRound(game, 'scissors', 'rock');

    assert.equal(result.outcome, 'defeat');
    assert.equal(game.computerWins, 2);
});

test('ties do not consume decisive rounds and can be repeated', () => {
    const game = createRockPaperScissorsGame();
    const result = playRockPaperScissorsRound(game, 'rock', 'rock');

    assert.equal(result.roundResult, 'tie');
    assert.equal(game.decisiveRounds, 0);
    assert.equal(game.ties, 1);
    assert.equal(game.history.length, 1);
});

test('locked games reject new rounds without changing history', () => {
    const game = createRockPaperScissorsGame();
    playRockPaperScissorsRound(game, 'rock', 'scissors');
    const historyLength = game.history.length;
    const result = playRockPaperScissorsRound(game, 'paper', 'rock');

    assert.equal(result.roundResult, null);
    assert.equal(game.history.length, historyLength);
    assert.equal(game.playerWins, 1);
});

test('timeouts count as a computer victory and are recorded', () => {
    const game = createRockPaperScissorsGame();
    const result = playRockPaperScissorsTimeout(game, 'paper');

    assert.equal(result.roundResult, 'defeat');
    assert.equal(result.timedOut, true);
    assert.equal(game.computerWins, 1);
    assert.equal(game.decisiveRounds, 1);
    assert.equal(game.ties, 0);
    assert.equal(game.history[0].timedOut, true);
    assert.equal(game.history[0].playerChoice, null);
});

test('easy difficulty chooses at random', () => {
    assert.equal(chooseComputerMove('easy', [], [], () => 0), 'rock');
    assert.equal(chooseComputerMove('easy', [], [], () => 0.4), 'paper');
    assert.equal(chooseComputerMove('easy', [], [], () => 0.99), 'scissors');
});

test('normal difficulty avoids repeating the last computer move', () => {
    const choices = [0, 0.99].map((value) => chooseComputerMove('normal', [], ['rock'], () => value));

    assert.deepEqual(choices, ['paper', 'scissors']);
});

test('hard difficulty counters the players most used move', () => {
    const choice = chooseComputerMove('hard', ['rock', 'rock', 'paper', 'scissors'], [], () => 0.1);

    assert.equal(choice, getCounterChoice('rock'));
    assert.equal(choice, 'paper');
});

test('hard difficulty falls back safely without enough player history', () => {
    const choice = chooseComputerMove('hard', ['rock'], [], () => 0.1);

    assert.equal(typeof choice, 'string');
    assert.ok(['rock', 'paper', 'scissors'].includes(choice));
});

test('most used choice ignores invalid values and reports favoritism', () => {
    assert.equal(getMostUsedChoice(['rock', 'paper', 'paper', 'invalid', 'scissors']), 'paper');
    assert.equal(getMostUsedChoice(['invalid']), null);
});

test('difficulty normalizes unknown values', () => {
    const game = createRockPaperScissorsGame('unknown');
    assert.equal(game.difficulty, 'normal');
    setRockPaperScissorsDifficulty(game, 'hard');
    assert.equal(game.difficulty, 'hard');
    setRockPaperScissorsDifficulty(game, 'unsupported');
    assert.equal(game.difficulty, 'normal');
});
