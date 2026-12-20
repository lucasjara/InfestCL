export const rpsChoices = ['rock', 'paper', 'scissors'];
export const rpsDifficulties = ['easy', 'normal', 'hard'];

const rpsWinsAgainst = {
    rock: 'scissors',
    paper: 'rock',
    scissors: 'paper',
};

const rpsCounters = {
    rock: 'paper',
    paper: 'scissors',
    scissors: 'rock',
};

function normalizeDifficulty(difficulty) {
    return rpsDifficulties.includes(difficulty) ? difficulty : 'normal';
}

function randomIndex(length, random) {
    const value = Number(random());
    const safeValue = Number.isFinite(value) ? Math.min(0.999999, Math.max(0, value)) : 0;
    return Math.floor(safeValue * length);
}

export function createRockPaperScissorsGame(difficulty = 'normal') {
    return {
        playerWins: 0,
        computerWins: 0,
        decisiveRounds: 0,
        ties: 0,
        locked: false,
        finished: false,
        lastResult: null,
        difficulty: normalizeDifficulty(difficulty),
        playerChoices: [],
        computerChoices: [],
        history: [],
    };
}

export function setRockPaperScissorsDifficulty(game, difficulty) {
    if (game) {
        game.difficulty = normalizeDifficulty(difficulty);
    }
    return game;
}

export function getComputerChoice(random = Math.random) {
    return rpsChoices[randomIndex(rpsChoices.length, random)];
}

export function getCounterChoice(choice) {
    return rpsCounters[choice] ?? null;
}

export function getMostUsedChoice(choices = []) {
    const counts = new Map();
    let mostUsed = null;
    let highestCount = 0;

    choices.forEach((choice) => {
        if (!rpsChoices.includes(choice)) {
            return;
        }
        const count = (counts.get(choice) ?? 0) + 1;
        counts.set(choice, count);
        if (count > highestCount) {
            highestCount = count;
            mostUsed = choice;
        }
    });

    return mostUsed;
}

export function chooseComputerMove(difficulty = 'normal', playerHistory = [], computerHistory = [], random = Math.random) {
    const mode = normalizeDifficulty(difficulty);
    const lastComputerChoice = computerHistory[computerHistory.length - 1] ?? null;
    const optionsWithoutRepeat = lastComputerChoice
        ? rpsChoices.filter((choice) => choice !== lastComputerChoice)
        : rpsChoices;

    if (mode === 'easy') {
        return getComputerChoice(random);
    }

    if (mode === 'normal') {
        return optionsWithoutRepeat[randomIndex(optionsWithoutRepeat.length, random)];
    }

    const recentPlayerChoices = playerHistory.filter((choice) => rpsChoices.includes(choice)).slice(-12);
    const roll = Number(random());
    const safeRoll = Number.isFinite(roll) ? Math.min(0.999999, Math.max(0, roll)) : 0;

    if (recentPlayerChoices.length >= 3 && safeRoll < 0.7) {
        const counter = getCounterChoice(getMostUsedChoice(recentPlayerChoices));
        if (counter) {
            return counter;
        }
    }

    return optionsWithoutRepeat[randomIndex(optionsWithoutRepeat.length, random)];
}

export function resolveRockPaperScissors(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
        return 'tie';
    }

    return rpsWinsAgainst[playerChoice] === computerChoice ? 'victory' : 'defeat';
}

function registerRound(game, playerChoice, computerChoice, roundResult, timedOut = false) {
    game.locked = true;
    game.lastResult = roundResult;
    game.history.push({
        playerChoice,
        computerChoice,
        result: roundResult,
        timedOut,
    });

    if (rpsChoices.includes(playerChoice)) {
        game.playerChoices.push(playerChoice);
    }
    if (rpsChoices.includes(computerChoice)) {
        game.computerChoices.push(computerChoice);
    }

    if (roundResult === 'tie') {
        game.ties += 1;
    } else {
        game.decisiveRounds += 1;
        if (roundResult === 'victory') {
            game.playerWins += 1;
        } else {
            game.computerWins += 1;
        }
    }

    if (game.playerWins >= 2) {
        game.finished = true;
        game.outcome = 'victory';
    } else if (game.computerWins >= 2) {
        game.finished = true;
        game.outcome = 'defeat';
    }
}

export function playRockPaperScissorsRound(game, playerChoice, computerChoice = getComputerChoice()) {
    if (game.finished || game.locked) {
        return { roundResult: null, playerChoice, computerChoice, ...game };
    }

    const roundResult = resolveRockPaperScissors(playerChoice, computerChoice);
    registerRound(game, playerChoice, computerChoice, roundResult);

    return { roundResult, playerChoice, computerChoice, ...game };
}

export function playRockPaperScissorsTimeout(game, computerChoice = getComputerChoice()) {
    if (game.finished || game.locked) {
        return { roundResult: null, playerChoice: null, computerChoice, timedOut: true, ...game };
    }

    const safeComputerChoice = rpsChoices.includes(computerChoice) ? computerChoice : getComputerChoice();
    registerRound(game, null, safeComputerChoice, 'defeat', true);

    return {
        roundResult: 'defeat',
        playerChoice: null,
        computerChoice: safeComputerChoice,
        timedOut: true,
        ...game,
    };
}
