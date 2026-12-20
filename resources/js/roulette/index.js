import { setActiveScreen } from './navigation.js';
import {
    ROULETTE_STORAGE_KEY,
    createRouletteState,
    getGlobalElapsedSeconds,
    recordChallengeOutcome,
    registerChallengeAttempt,
    selectPendingChallenge,
    startGlobalTimer,
    stopGlobalTimer,
} from './state.js';
import {
    formatTime,
    getChallengeInstructions,
    getResultCopy,
    playInterfaceSound,
} from './ui.js';
import {
    chooseComputerMove,
    createRockPaperScissorsGame,
    getComputerChoice,
    getMostUsedChoice,
    playRockPaperScissorsRound,
    playRockPaperScissorsTimeout,
    setRockPaperScissorsDifficulty,
} from './rock-paper-scissors.js';
import {
    addSurvivalScore,
    circleCollision,
    createSpaceDefenderGame,
    getShipRotation,
    getSpaceDifficulty,
    updateSpaceStage,
} from './space-defender.js';
import {
    TRIVIA_TIME_LIMIT_SECONDS,
    createTriviaAnswerButton,
    createTriviaGame,
    fetchTriviaQuestions,
    getRecentlySeenQuestions,
    rememberTriviaQuestions,
    resolveTriviaAnswer,
} from './trivia.js';
import {
    MAZE_TIME_LIMIT_SECONDS,
    createMazeGame,
    moveMazePlayer,
} from './maze.js';

try {
    window.localStorage.removeItem(ROULETTE_STORAGE_KEY);
} catch {
    // localStorage can be unavailable in private contexts.
}

const state = createRouletteState();

const roulette = document.querySelector('[data-roulette]');
const spinButton = document.querySelector('[data-spin-roulette]');
const selectedPanel = document.querySelector('[data-selected-challenge]');
const selectedName = document.querySelector('[data-selected-name]');
const selectedDescription = document.querySelector('[data-selected-description]');
const selectedImage = document.querySelector('[data-selected-image]');
const startButton = document.querySelector('[data-start-challenge]');
const backButtons = document.querySelectorAll('[data-back-to-roulette]');
const soundButton = document.querySelector('[data-sound-toggle]');
const progress = document.querySelector('[data-roulette-progress]');
const completedCount = document.querySelector('[data-roulette-completed]');
const timer = document.querySelector('[data-global-time]');
const effectiveTimeDisplays = document.querySelectorAll('[data-roulette-effective-time], [data-global-time]');
const instructionName = document.querySelector('[data-instruction-name]');
const beginButton = document.querySelector('[data-begin-challenge]');
const countdown = document.querySelector('[data-countdown]');
const instructionsScreen = document.querySelector('[data-instructions-panel]');
const countdownPanel = document.querySelector('[data-countdown-panel]');
const roulettePage = document.querySelector('[data-roulette-page]');
const triviaApiUrl = roulettePage?.dataset.triviaApiUrl ?? '/api/questions';
const instructionObjective = document.querySelector('[data-instruction-objective]');
const instructionControls = document.querySelector('[data-instruction-controls]');
const instructionTime = document.querySelector('[data-instruction-time]');
const individualTimeWrapper = document.querySelector('[data-individual-time-wrapper]');
const resultCard = document.querySelector('[data-result-card]');
const resultEyebrow = document.querySelector('[data-result-eyebrow]');
const resultTitle = document.querySelector('[data-result-title]');
const resultDescription = document.querySelector('[data-result-description]');
const retryButton = document.querySelector('[data-retry-challenge]');
const returnButtons = document.querySelectorAll('[data-return-to-roulette]');
const directSelector = document.querySelector('[data-direct-selector]');
const directChallengeButtons = document.querySelectorAll('[data-direct-challenge]');
const celebrationBadges = document.querySelector('[data-celebration-badges]');
const celebrationTime = document.querySelector('[data-celebration-time]');
const finalTime = document.querySelector('[data-roulette-final-time]');
const infestMasterBadge = document.querySelector('[data-infest-master-badge]');
const speedMasterBadge = document.querySelector('[data-speed-master-badge]');
const abandonDialog = document.querySelector('[data-abandon-dialog]');
const rpsScreen = document.querySelector('[data-rps-screen]');
const rpsCard = document.querySelector('[data-rps-card]');
const rpsChoiceButtons = document.querySelectorAll('[data-rps-choice]');
const rpsPlayerChoice = document.querySelector('[data-rps-player-choice]');
const rpsComputerChoice = document.querySelector('[data-rps-computer-choice]');
const rpsPlayerIcon = document.querySelector('[data-rps-player-icon]');
const rpsComputerIcon = document.querySelector('[data-rps-computer-icon]');
const rpsRoundResult = document.querySelector('[data-rps-round-result]');
const rpsRoundClock = document.querySelector('[data-rps-round-clock]');
const rpsRoundNumber = document.querySelector('[data-rps-round-number]');
const rpsRoundTimer = document.querySelector('[data-rps-round-timer]');
const rpsRoundFill = document.querySelector('[data-rps-round-fill]');
const rpsChoices = document.querySelector('[data-rps-choices]');
const rpsConfetti = document.querySelector('[data-rps-confetti]');
const rpsDifficultyButtons = document.querySelectorAll('[data-rps-difficulty]');
const rpsDifficultyDescription = document.querySelector('[data-rps-difficulty-description]');
const rpsPlayerWins = document.querySelector('[data-rps-player-wins]');
const rpsComputerWins = document.querySelector('[data-rps-computer-wins]');
const rpsRounds = document.querySelector('[data-rps-rounds]');
const rpsTies = document.querySelector('[data-rps-ties]');
const rpsPlayerPips = document.querySelector('[data-rps-player-pips]');
const rpsComputerPips = document.querySelector('[data-rps-computer-pips]');
const rpsSummary = document.querySelector('[data-rps-summary]');
const rpsSummaryRounds = document.querySelector('[data-rps-summary-rounds]');
const rpsSummaryTies = document.querySelector('[data-rps-summary-ties]');
const rpsSummaryFavorite = document.querySelector('[data-rps-summary-favorite]');
const rpsSummaryTime = document.querySelector('[data-rps-summary-time]');
const rpsResultHistory = document.querySelector('[data-rps-result-history]');
const spaceScreen = document.querySelector('[data-space-screen]');
const spaceCanvas = document.querySelector('[data-space-canvas]');
const spaceScore = document.querySelector('[data-space-score]');
const spaceStage = document.querySelector('[data-space-stage]');
const spaceControlButtons = document.querySelectorAll('[data-space-control]');
const triviaScreen = document.querySelector('[data-trivia-screen]');
const triviaProgress = document.querySelector('[data-trivia-progress]');
const triviaDifficulty = document.querySelector('[data-trivia-difficulty]');
const triviaCategory = document.querySelector('[data-trivia-category]');
const triviaQuestion = document.querySelector('[data-trivia-question]');
const triviaAnswers = document.querySelector('[data-trivia-answers]');
const triviaFeedback = document.querySelector('[data-trivia-feedback]');
const mazeScreen = document.querySelector('[data-maze-screen]');
const mazeCanvas = document.querySelector('[data-maze-canvas]');
const mazeControlButtons = document.querySelectorAll('[data-maze-control]');
const mazeDistance = document.querySelector('[data-maze-distance]');
const mazeStatus = document.querySelector('[data-maze-status]');
const resetProgressButton = document.querySelector('[data-reset-progress]');
let countdownInterval = null;
let currentRouletteRotation = 0;
let individualTimerRemaining = null;
let activeGame = false;
let rpsGame = createRockPaperScissorsGame();
let rpsDifficulty = 'normal';
let rpsRoundTimerId = null;
let rpsRevealTimeouts = [];
let rpsLastChoice = null;
let spaceGame = createSpaceDefenderGame();
let spaceAnimationFrame = null;
let triviaGame = createTriviaGame();
let triviaAbortController = null;
let mazeGame = createMazeGame();

const challengeColors = {
    'rock-paper-scissors': '#ef4444',
    'space-defender': '#5c36a5',
    trivia: '#22c55e',
    maze: '#eab308',
};

function startIndividualTimer(seconds, onExpire) {
    const startedAt = performance.now();
    const timerId = window.setInterval(() => {
        const elapsed = (performance.now() - startedAt) / 1000;
        const remaining = Math.max(0, seconds - elapsed);

        document.querySelectorAll('[data-individual-time]').forEach((element) => {
            element.textContent = `${Math.ceil(remaining)}s`;
        });

        if (remaining <= 0) {
            window.clearInterval(timerId);
            individualTimerRemaining = null;
            onExpire?.();
        }
    }, 100);

    individualTimerRemaining = timerId;
    return timerId;
}

function stopIndividualTimer() {
    if (individualTimerRemaining) {
        window.clearInterval(individualTimerRemaining);
        individualTimerRemaining = null;
    }
}

function startChallengeIndividualTimer(seconds) {
    individualTimeWrapper.hidden = false;
    document.querySelectorAll('[data-individual-time]').forEach((element) => {
        element.textContent = `${seconds}s`;
    });
    startIndividualTimer(seconds, () => {
        if (!activeGame) {
            return;
        }
        if (state.selectedId === 'trivia') {
            finishTrivia();
            return;
        }
        showResult('defeat', {
            timeUsedSeconds: seconds,
            score: state.selectedId === 'rock-paper-scissors'
                ? rpsGame.playerWins
                : state.selectedId === 'maze'
                    ? (mazeGame.won ? 1 : 0)
                    : 0,
        });
    });
}

function centerActiveGame() {
    window.requestAnimationFrame(() => {
        const screen = document.querySelector(`[data-roulette-screen="${state.activeScreen}"]`);
        const card = screen?.firstElementChild;
        if (!screen || !card) {
            return;
        }

        card.setAttribute('tabindex', '-1');
        card.focus({ preventScroll: true });

        const cardTop = card.getBoundingClientRect().top + window.scrollY;
        const visibleHeight = window.innerHeight;
        const centeredOffset = (visibleHeight - card.offsetHeight) / 2;
        const preferredOffset = Math.max(32, centeredOffset - 32);
        const targetTop = Math.max(0, cardTop - preferredOffset);
        window.scrollTo({ top: targetTop, behavior: 'auto' });
    });
}

let lastDisplayedGlobalTime = null;

function updateGlobalTimerDisplay() {
    const elapsed = Math.floor(getGlobalElapsedSeconds(state));
    const formattedTime = formatTime(elapsed);
    if (formattedTime === lastDisplayedGlobalTime) {
        return;
    }
    lastDisplayedGlobalTime = formattedTime;
    if (timer) {
        timer.textContent = formattedTime;
    }
    effectiveTimeDisplays.forEach((element) => {
        element.textContent = formattedTime;
    });
}

function renderProgress() {
    const completed = state.challenges.filter((challenge) => challenge.completed).length;
    if (directSelector) {
        directSelector.hidden = completed !== 4;
    }
    if (progress) {
        progress.textContent = `${completed}/4`;
        progress.setAttribute('aria-label', `${completed} de 4 experiencias completadas`);
    }
    if (resetProgressButton) {
        const hasProgress = completed > 0
            || state.history.length > 0
            || state.challenges.some((challenge) => challenge.attempts > 0);
        resetProgressButton.hidden = !hasProgress;
    }
    if (completedCount) {
        completedCount.textContent = `${completed}/4`;
        completedCount.setAttribute('aria-label', `${completed} de 4 desafíos completados`);
    }

    directChallengeButtons.forEach((button) => {
        const challenge = state.challenges.find((item) => item.id === button.dataset.directChallenge);
        button.dataset.completed = challenge?.completed ? 'true' : 'false';
        button.setAttribute('aria-label', challenge?.completed
            ? `${challenge.name}, completado. Seleccionar para reintentar`
            : `Seleccionar ${challenge?.name ?? button.textContent.trim()}`);
    });

    document.querySelectorAll('[data-challenge-status]').forEach((status) => {
        const challenge = state.challenges.find((item) => item.id === status.dataset.challengeStatus);
        if (!challenge) {
            return;
        }

        status.dataset.status = challenge.completed ? 'completed' : 'pending';
        const stateLabel = status.querySelector('[data-challenge-state-label]');
        if (stateLabel) {
            stateLabel.textContent = challenge.completed ? 'Completada' : 'Pendiente';
        }
    });
}

function renderSelection(challenge) {
    if (!challenge) {
        selectedName.textContent = 'Cuatro experiencias completadas';
        selectedDescription.textContent = 'Ya puedes jugar cualquier desafío nuevamente.';
        selectedImage.hidden = true;
        selectedPanel.hidden = false;
        spinButton.disabled = true;
        startButton.hidden = true;
        return;
    }

    state.selectedId = challenge.id;
    selectedName.textContent = challenge.name;
    selectedDescription.textContent = challenge.description;
    selectedImage.src = challenge.image;
    selectedImage.alt = `Imagen representativa de ${challenge.name}`;
    selectedImage.hidden = false;
    selectedPanel.hidden = false;
    selectedImage.style.setProperty(
        '--selected-challenge-color',
        challengeColors[challenge.id] ?? '#c4f05b',
    );
    instructionName.textContent = challenge.name;

    const instructions = getChallengeInstructions(challenge.id);
    instructionObjective.textContent = instructions.objective;
    instructionControls.textContent = instructions.controls;
    instructionTime.textContent = `Dispones de ${instructions.time} segundos después de la cuenta regresiva.`;
}

function spinRoulette() {
    const challenge = selectPendingChallenge(state.challenges);
    if (!challenge) {
        renderSelection(null);
        return;
    }

    spinButton.disabled = true;
    selectedPanel.hidden = true;
    roulette.classList.remove('is-selected');

    const challengeIndex = state.challenges.findIndex((item) => item.id === challenge.id);
    const rotations = 4 + Math.floor(Math.random() * 3);
    const segmentAngle = 360 / state.challenges.length;
    const currentAngle = ((currentRouletteRotation % 360) + 360) % 360;
    const targetAngle = (360 - (challengeIndex * segmentAngle)) % 360;
    const alignmentDelta = (targetAngle - currentAngle + 360) % 360;
    currentRouletteRotation += (rotations * 360) + alignmentDelta;

    roulette.style.transform = `rotate(${currentRouletteRotation}deg)`;
    roulette.style.setProperty('--roulette-counter-rotation', `${-currentRouletteRotation}deg`);

    window.setTimeout(() => {
        roulette.classList.remove('is-spinning');
        roulette.classList.add('is-selected');
        renderSelection(challenge);
        spinButton.disabled = state.challenges.every((challenge) => challenge.completed);
        playInterfaceSound(state.soundEnabled, 'selection');
    }, 1800);
}

function renderSoundButton() {
    if (!soundButton) {
        return;
    }

    soundButton.setAttribute('aria-pressed', String(state.soundEnabled));
    soundButton.textContent = state.soundEnabled ? 'Sonido activo' : 'Sonido silencioso';
}

function resetChallengeView() {
    if (countdownInterval) {
        window.clearInterval(countdownInterval);
        countdownInterval = null;
    }

    stopIndividualTimer();
    individualTimeWrapper.hidden = true;
    instructionsScreen.querySelectorAll('[data-instructions-content]').forEach((element) => {
        element.hidden = false;
    });
    countdown.hidden = true;
    countdownPanel.hidden = true;
    beginButton.hidden = false;
}

const rpsLabels = {
    rock: 'Piedra',
    paper: 'Papel',
    scissors: 'Tijera',
};


const RPS_DIFFICULTY_COPY = {
    easy: 'Fácil: la computadora elige al azar.',
    normal: 'Normal: la computadora evita repetir su última jugada.',
    hard: 'Difícil: detecta tu jugada más usada y busca contrarrestarla.',
};

const RPS_ICON_MARKUP = {
    rock: `<svg viewBox="0 0 64 64" role="presentation" focusable="false" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 37V26a5 5 0 0 1 10 0v-3a5 5 0 0 1 10 0v2a5 5 0 0 1 10 0v12c0 9-6 16-15 16s-15-7-15-16Z" fill="currentColor" opacity=".14"/>
        <path d="M18 37V26a5 5 0 0 1 10 0v-3a5 5 0 0 1 10 0v2a5 5 0 0 1 10 0v12c0 9-6 16-15 16s-15-7-15-16Z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M28 23v10M38 22v11M18 31h10M18 39h9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
    paper: `<svg viewBox="0 0 64 64" role="presentation" focusable="false" xmlns="http://www.w3.org/2000/svg">
        <path d="M20 45V23a4.5 4.5 0 0 1 9 0v12-17a4.5 4.5 0 0 1 9 0v17-15a4.5 4.5 0 0 1 9 0v15-9a4.5 4.5 0 0 1 9 0v19c0 6-5 11-11 11H31c-6 0-11-5-11-11Z" fill="currentColor" opacity=".14"/>
        <path d="M20 45V23a4.5 4.5 0 0 1 9 0v12-17a4.5 4.5 0 0 1 9 0v17-15a4.5 4.5 0 0 1 9 0v15-9a4.5 4.5 0 0 1 9 0v19c0 6-5 11-11 11H31c-6 0-11-5-11-11Z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>
    </svg>`,
    scissors: `<svg viewBox="0 0 64 64" role="presentation" focusable="false" xmlns="http://www.w3.org/2000/svg">
        <path d="M21 14 43 42M43 14 21 42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <circle cx="16" cy="47" r="6" fill="none" stroke="currentColor" stroke-width="3.4"/>
        <circle cx="48" cy="47" r="6" fill="none" stroke="currentColor" stroke-width="3.4"/>
        <circle cx="16" cy="47" r="1.8" fill="currentColor"/>
        <circle cx="48" cy="47" r="1.8" fill="currentColor"/>
    </svg>`,
};

function getRpsIconMarkup(choice) {
    return RPS_ICON_MARKUP[choice] ?? '';
}

function renderRpsDifficulty() {
    rpsDifficultyButtons.forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.rpsDifficulty === rpsDifficulty));
    });
    if (rpsDifficultyDescription) {
        rpsDifficultyDescription.textContent = RPS_DIFFICULTY_COPY[rpsDifficulty];
    }
}

function renderRpsOptionIcons() {
    rpsChoiceButtons.forEach((button) => {
        const host = button.querySelector('[data-rps-option-icon]');
        if (host && !host.firstChild) {
            host.innerHTML = getRpsIconMarkup(button.dataset.rpsChoice);
        }
    });
}

function updateRpsPips(host, wins) {
    if (!host) {
        return;
    }
    Array.from(host.children).forEach((pip, index) => {
        pip.classList.toggle('is-won', index < wins);
    });
}

function renderRockPaperScissors() {
    rpsPlayerWins.textContent = String(rpsGame.playerWins);
    rpsComputerWins.textContent = String(rpsGame.computerWins);
    rpsRounds.textContent = `${rpsGame.decisiveRounds}/3`;
    if (rpsTies) {
        rpsTies.textContent = String(rpsGame.ties);
    }
    updateRpsPips(rpsPlayerPips, rpsGame.playerWins);
    updateRpsPips(rpsComputerPips, rpsGame.computerWins);
}

function clearRpsRoundTimer() {
    if (rpsRoundTimerId) {
        window.clearInterval(rpsRoundTimerId);
        rpsRoundTimerId = null;
    }
}

function clearRpsRevealTimeouts() {
    rpsRevealTimeouts.forEach((timer) => window.clearTimeout(timer));
    rpsRevealTimeouts = [];
}

function clearRpsTimers() {
    clearRpsRoundTimer();
    clearRpsRevealTimeouts();
}

function scheduleRpsReveal(callback, delay) {
    rpsRevealTimeouts.push(window.setTimeout(callback, delay));
}

function setRpsButtonsDisabled(disabled) {
    rpsChoiceButtons.forEach((button) => {
        button.disabled = disabled;
    });
}

function focusRpsChoice(choice) {
    const buttons = Array.from(rpsChoiceButtons);
    const target = buttons.find((button) => button.dataset.rpsChoice === choice) ?? buttons[0];
    target?.focus({ preventScroll: true });
}

function setRpsClock(remainingMs) {
    const safeRemaining = Math.max(0, remainingMs);
    if (rpsRoundTimer) {
        rpsRoundTimer.textContent = `${Math.ceil(safeRemaining / 1000)}s`;
    }
    if (rpsRoundFill) {
        rpsRoundFill.style.width = `${Math.min(100, (safeRemaining / 5000) * 100)}%`;
    }
    rpsRoundClock?.classList.toggle('is-urgent', safeRemaining <= 2000);
}

function buildRpsSummary(timeUsedSeconds) {
    return {
        rounds: rpsGame.decisiveRounds,
        ties: rpsGame.ties,
        favorite: getMostUsedChoice(rpsGame.playerChoices),
        timeUsedSeconds,
        history: rpsGame.history.map((entry, index) => ({ ...entry, round: index + 1 })).slice(-5),
    };
}

function renderRpsResultSummary(summary) {
    if (!rpsSummary) {
        return;
    }
    if (!summary) {
        rpsSummary.hidden = true;
        rpsResultHistory?.replaceChildren();
        return;
    }

    rpsSummary.hidden = false;
    if (rpsSummaryRounds) {
        rpsSummaryRounds.textContent = String(summary.rounds);
    }
    if (rpsSummaryTies) {
        rpsSummaryTies.textContent = String(summary.ties);
    }
    if (rpsSummaryFavorite) {
        rpsSummaryFavorite.textContent = summary.favorite ? rpsLabels[summary.favorite] : 'Sin jugadas';
    }
    if (rpsSummaryTime) {
        rpsSummaryTime.textContent = formatTime(summary.timeUsedSeconds ?? 0);
    }
    if (!rpsResultHistory) {
        return;
    }

    const rows = (summary.history ?? []).map((entry) => {
        const row = document.createElement('p');
        const label = document.createElement('span');
        const outcome = document.createElement('strong');
        const player = entry.playerChoice ? rpsLabels[entry.playerChoice] : 'Sin jugada';
        const computer = rpsLabels[entry.computerChoice] ?? '-';
        const resultLabel = entry.result === 'victory'
            ? 'Victoria'
            : entry.result === 'tie'
                ? 'Empate'
                : 'Derrota';
        label.textContent = `Ronda ${entry.round}: ${player} vs ${computer}`;
        outcome.textContent = resultLabel;
        outcome.dataset.outcome = entry.result;
        row.append(label, outcome);
        return row;
    });
    rpsResultHistory.replaceChildren(...rows);
}

function resetRpsInterface() {
    if (rpsPlayerChoice) {
        rpsPlayerChoice.textContent = '-';
    }
    if (rpsComputerChoice) {
        rpsComputerChoice.textContent = '-';
    }
    if (rpsPlayerIcon) {
        rpsPlayerIcon.innerHTML = '';
    }
    if (rpsComputerIcon) {
        rpsComputerIcon.innerHTML = '';
    }
    rpsPlayerIcon?.closest('.rps-choice-panel')?.classList.remove('is-revealed', 'is-timeout');
    rpsComputerIcon?.closest('.rps-choice-panel')?.classList.remove('is-revealed', 'is-timeout');
    if (rpsRoundResult) {
        rpsRoundResult.textContent = 'Elige tu jugada';
        rpsRoundResult.removeAttribute('data-outcome');
    }
    rpsChoices?.classList.remove('is-shaking');
    rpsCard?.classList.remove('is-won', 'is-defeated');
    rpsRoundClock?.classList.remove('is-urgent');
    if (rpsRoundNumber) {
        rpsRoundNumber.textContent = '1';
    }
    if (rpsRoundFill) {
        rpsRoundFill.style.width = '100%';
    }
    if (rpsRoundTimer) {
        rpsRoundTimer.textContent = '5s';
    }
    renderRpsDifficulty();
    renderRpsOptionIcons();
    renderRockPaperScissors();
}

function startRpsRound() {
    clearRpsRoundTimer();
    if (!activeGame || state.activeScreen !== 'rock-paper-scissors' || rpsGame.finished) {
        return;
    }

    rpsGame.locked = false;
    setRpsButtonsDisabled(false);
    rpsRoundResult.removeAttribute('data-outcome');
    rpsRoundResult.textContent = rpsGame.history.length ? 'Nueva ronda: elige tu jugada' : 'Elige tu jugada';
    if (rpsPlayerIcon) {
        rpsPlayerIcon.innerHTML = '';
    }
    if (rpsComputerIcon) {
        rpsComputerIcon.innerHTML = '';
    }
    rpsPlayerChoice.textContent = '-';
    rpsComputerChoice.textContent = '-';
    rpsPlayerIcon?.closest('.rps-choice-panel')?.classList.remove('is-revealed', 'is-timeout');
    rpsComputerIcon?.closest('.rps-choice-panel')?.classList.remove('is-revealed');
    rpsCard?.classList.remove('is-won', 'is-defeated');

    if (rpsRoundNumber) {
        rpsRoundNumber.textContent = String(rpsGame.history.length + 1);
    }

    const duration = 5000;
    const deadline = performance.now() + duration;
    setRpsClock(duration);
    rpsRoundTimerId = window.setInterval(() => {
        const remaining = deadline - performance.now();
        if (remaining <= 0) {
            clearRpsRoundTimer();
            setRpsClock(0);
            handleRpsTimeout();
            return;
        }
        setRpsClock(remaining);
    }, 100);

    focusRpsChoice(rpsLastChoice);
}

function handleRpsTimeout() {
    if (!activeGame || state.activeScreen !== 'rock-paper-scissors' || rpsGame.finished || rpsGame.locked) {
        return;
    }

    const computerChoice = chooseComputerMove(rpsDifficulty, rpsGame.playerChoices, rpsGame.computerChoices);
    const result = playRockPaperScissorsTimeout(rpsGame, computerChoice);
    beginRpsReveal(null, computerChoice, result, true);
}

function handleRpsChoice(choice) {
    if (!activeGame || state.activeScreen !== 'rock-paper-scissors' || rpsGame.finished || rpsGame.locked) {
        return;
    }
    if (!['rock', 'paper', 'scissors'].includes(choice)) {
        return;
    }

    rpsLastChoice = choice;
    const computerChoice = chooseComputerMove(
        rpsDifficulty,
        [...rpsGame.playerChoices, choice],
        rpsGame.computerChoices,
    );
    const result = playRockPaperScissorsRound(rpsGame, choice, computerChoice);
    beginRpsReveal(choice, computerChoice, result, false);
}

function burstRpsConfetti() {
    if (!rpsConfetti || RPS_REDUCED_MOTION) {
        return;
    }

    const colors = ['#5c36a5', '#8b5cf6', '#22c55e', '#eab308', '#ef4444'];
    rpsConfetti.replaceChildren();
    for (let index = 0; index < 18; index += 1) {
        const piece = document.createElement('span');
        piece.style.setProperty('--rps-x', `${8 + Math.random() * 84}%`);
        piece.style.setProperty('--rps-color', colors[index % colors.length]);
        piece.style.setProperty('--rps-rotate', `${Math.random() * 180}deg`);
        piece.style.setProperty('--rps-delay', `${Math.random() * 0.18}s`);
        rpsConfetti.append(piece);
    }
    window.setTimeout(() => rpsConfetti.replaceChildren(), 1400);
}

function beginRpsReveal(playerChoice, computerChoice, result, timedOut = false) {
    clearRpsTimers();
    setRpsButtonsDisabled(true);
    rpsChoices?.classList.add('is-shaking');
    rpsCard?.classList.remove('is-won', 'is-defeated');
    rpsRoundResult.removeAttribute('data-outcome');

    const playerPanel = rpsPlayerIcon?.closest('.rps-choice-panel');
    const computerPanel = rpsComputerIcon?.closest('.rps-choice-panel');
    playerPanel?.classList.remove('is-revealed');
    computerPanel?.classList.remove('is-revealed', 'is-timeout');
    playerPanel?.classList.toggle('is-timeout', timedOut);

    if (rpsPlayerIcon) {
        rpsPlayerIcon.innerHTML = playerChoice ? getRpsIconMarkup(playerChoice) : '';
    }
    if (rpsComputerIcon) {
        rpsComputerIcon.innerHTML = '';
    }
    rpsPlayerChoice.textContent = playerChoice ? rpsLabels[playerChoice] : 'Sin jugada';
    rpsComputerChoice.textContent = '...';

    rpsRoundResult.textContent = 'Piedra...';
    playInterfaceSound(state.soundEnabled, 'countdown');

    scheduleRpsReveal(() => {
        rpsRoundResult.textContent = 'Papel...';
    }, 320);
    scheduleRpsReveal(() => {
        rpsRoundResult.textContent = 'Tijera...';
    }, 640);
    scheduleRpsReveal(() => {
        rpsChoices?.classList.remove('is-shaking');
        if (rpsComputerIcon) {
            rpsComputerIcon.innerHTML = getRpsIconMarkup(computerChoice);
        }
        rpsComputerChoice.textContent = rpsLabels[computerChoice] ?? '-';
        playerPanel?.classList.add('is-revealed');
        computerPanel?.classList.add('is-revealed');

        const isTie = result.roundResult === 'tie';
        const isVictory = result.roundResult === 'victory';
        rpsRoundResult.dataset.outcome = timedOut ? 'defeat' : result.roundResult;
        if (timedOut) {
            rpsRoundResult.textContent = 'Tiempo agotado: la ronda es para la computadora';
        } else if (isTie) {
            rpsRoundResult.textContent = 'Empate: repitan la jugada';
        } else if (isVictory) {
            rpsRoundResult.textContent = 'Ganaste esta ronda';
        } else {
            rpsRoundResult.textContent = 'La computadora ganó esta ronda';
        }

        renderRockPaperScissors();

        if (isVictory) {
            playInterfaceSound(state.soundEnabled, 'selection');
            burstRpsConfetti();
            rpsCard?.classList.add('is-won');
        } else if (isTie) {
            playInterfaceSound(state.soundEnabled, 'countdown');
        } else {
            playInterfaceSound(state.soundEnabled, 'defeat');
            rpsCard?.classList.add('is-defeated');
        }

        if (result.outcome) {
            rpsRoundTimer.textContent = 'Fin';
            rpsRoundFill.style.width = '0%';
            rpsRoundClock?.classList.remove('is-urgent');
            scheduleRpsReveal(() => {
                const elapsed = getGlobalElapsedSeconds(state);
                showResult(result.outcome, {
                    timeUsedSeconds: elapsed,
                    score: rpsGame.playerWins,
                    rpsSummary: buildRpsSummary(elapsed),
                });
            }, 750);
            return;
        }

        scheduleRpsReveal(() => {
            startRpsRound();
        }, 950);
    }, 980);
}

function resetRockPaperScissors() {
    clearRpsTimers();
    rpsLastChoice = null;
    rpsGame = createRockPaperScissorsGame(rpsDifficulty);
    setRockPaperScissorsDifficulty(rpsGame, rpsDifficulty);
    rpsChoiceButtons.forEach((button) => {
        button.disabled = false;
    });
    resetRpsInterface();
}

function resetSpaceDefender() {
    if (spaceAnimationFrame) {
        window.cancelAnimationFrame(spaceAnimationFrame);
        spaceAnimationFrame = null;
    }
    spaceGame = createSpaceDefenderGame(
        spaceCanvas?.width ?? 760,
        spaceCanvas?.height ?? 440,
    );
    if (spaceScore) {
        spaceScore.textContent = '0';
    }
    if (spaceStage) {
        spaceStage.textContent = '1';
    }
}

function abortTriviaFetch() {
    if (triviaAbortController) {
        triviaAbortController.abort();
        triviaAbortController = null;
    }
}

function resetTrivia() {
    abortTriviaFetch();
    triviaGame = createTriviaGame();
    triviaProgress.textContent = `1/5`;
    triviaDifficulty.textContent = 'Fácil';
    if (triviaCategory) {
        triviaCategory.textContent = '—';
    }
    triviaQuestion.textContent = 'Preparando preguntas...';
    triviaFeedback.textContent = '';
    while (triviaAnswers.firstChild) {
        triviaAnswers.removeChild(triviaAnswers.firstChild);
    }
}

let mazeContext = null;
let mazeFacing = 'down';
let mazeWalkFrame = 0;
let mazeWalkStartedAt = 0;
let mazeWalkFrameHandle = null;

const MAZE_HERO_COLORS = {
    outline: '#1b1530',
    cap: '#4c1d95',
    capLight: '#7c3aed',
    skin: '#f2c49b',
    skinShadow: '#dca574',
    eye: '#171325',
    shirt: '#6d28d9',
    shirtLight: '#8b5cf6',
    pants: '#312e81',
    shoe: '#0f172a',
    accent: '#fbbf24',
};

const MAZE_REDUCED_MOTION = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const RPS_REDUCED_MOTION = typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function getMazeContext() {
    if (!mazeCanvas) {
        return null;
    }
    if (!mazeContext) {
        mazeContext = mazeCanvas.getContext('2d');
    }
    return mazeContext;
}

function resizeMazeCanvas() {
    if (!mazeCanvas) {
        return;
    }
    const rect = mazeCanvas.getBoundingClientRect();
    const cssSize = Math.max(1, Math.round(rect.width || 600));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = Math.round(cssSize * dpr);
    if (mazeCanvas.width !== pixelSize || mazeCanvas.height !== pixelSize) {
        mazeCanvas.width = pixelSize;
        mazeCanvas.height = pixelSize;
    }
}

function updateMazeHud() {
    if (mazeDistance) {
        mazeDistance.textContent = mazeGame.remainingSteps >= 0
            ? String(mazeGame.remainingSteps)
            : '—';
    }
}

function announceMaze(message) {
    if (mazeStatus) {
        mazeStatus.textContent = message;
    }
}

function resetMaze() {
    mazeGame = createMazeGame();
    mazeFacing = 'down';
    mazeWalkFrame = 0;
    mazeWalkStartedAt = 0;
    updateMazeHud();
    resizeMazeCanvas();
    drawMaze();
    announceMaze(`Laberinto listo. Estǭs en fila 1, columna 1. Distancia a la salida: ${mazeGame.remainingSteps} pasos.`);
}

function drawMazeHero(context, centerX, centerY, cellSize, facing, walkFrame) {
    const unit = cellSize / 17;
    const bob = walkFrame === 1 ? -unit * 0.7 : 0;
    const top = centerY - unit * 7 + bob;
    const left = centerX - unit * 5;
    const stride = walkFrame === 1 ? 0.8 : 0;
    const armSwing = walkFrame === 1 ? 0.5 : -0.5;

    const block = (x, y, width, height, color) => {
        context.fillStyle = color;
        context.fillRect(left + x * unit, top + y * unit, width * unit, height * unit);
    };

    const part = (x, y, width, height, color) => {
        block(x - 0.4, y - 0.4, width + 0.8, height + 0.8, MAZE_HERO_COLORS.outline);
        block(x, y, width, height, color);
    };

    context.fillStyle = 'rgba(23, 19, 37, 0.16)';
    context.beginPath();
    context.ellipse(centerX, centerY + unit * 6.2, unit * 3.4, unit * 1.1, 0, 0, Math.PI * 2);
    context.fill();

    part(1.6 + stride, 9.2, 2.6, 4, MAZE_HERO_COLORS.pants);
    part(5.8 - stride, 9.2, 2.6, 4, MAZE_HERO_COLORS.pants);
    block(1.4 + stride, 12.4, 3, 1.4, MAZE_HERO_COLORS.shoe);
    block(5.6 - stride, 12.4, 3, 1.4, MAZE_HERO_COLORS.shoe);

    part(1.2, 5.4 + armSwing, 2, 3.2, MAZE_HERO_COLORS.shirt);
    part(6.8, 5.4 - armSwing, 2, 3.2, MAZE_HERO_COLORS.shirt);
    block(1.4, 8.1 + armSwing, 1.6, 1.3, MAZE_HERO_COLORS.skin);
    block(7, 8.1 - armSwing, 1.6, 1.3, MAZE_HERO_COLORS.skin);

    part(2, 5, 6, 5, MAZE_HERO_COLORS.shirt);
    block(2, 5, 6, 1.1, MAZE_HERO_COLORS.shirtLight);
    block(2.2, 8.9, 5.6, 1, MAZE_HERO_COLORS.accent);

    if (facing === 'up') {
        part(3, 6.1, 4, 3.1, MAZE_HERO_COLORS.accent);
        block(3.6, 6.8, 2.8, 1, MAZE_HERO_COLORS.cap);
        part(2, 0.8, 6, 4.8, MAZE_HERO_COLORS.cap);
        block(2.2, 1.3, 5.6, 1, MAZE_HERO_COLORS.capLight);
        block(2, 2.2, 6, 0.9, MAZE_HERO_COLORS.cap);
        return;
    }

    part(2, 0.8, 6, 4.8, MAZE_HERO_COLORS.skin);
    part(1.6, -0.2, 6.8, 2.4, MAZE_HERO_COLORS.cap);
    block(1.9, 1.1, 6.2, 0.9, MAZE_HERO_COLORS.capLight);
    block(1.6, 2, 6.8, 1, MAZE_HERO_COLORS.cap);

    if (facing === 'left') {
        block(2, 5, 1.3, 1.3, MAZE_HERO_COLORS.skin);
        block(3.3, 3, 1.3, 1.4, MAZE_HERO_COLORS.eye);
        block(2, 2.1, 4.6, 0.8, MAZE_HERO_COLORS.cap);
    } else if (facing === 'right') {
        block(6.7, 5, 1.3, 1.3, MAZE_HERO_COLORS.skin);
        block(5.4, 3, 1.3, 1.4, MAZE_HERO_COLORS.eye);
        block(3.4, 2.1, 4.6, 0.8, MAZE_HERO_COLORS.cap);
    } else {
        block(3.3, 3, 1.2, 1.4, MAZE_HERO_COLORS.eye);
        block(5.5, 3, 1.2, 1.4, MAZE_HERO_COLORS.eye);
        block(4.4, 4.7, 1.2, 0.7, MAZE_HERO_COLORS.skinShadow);
        block(1.6, 2.1, 6.8, 0.8, MAZE_HERO_COLORS.cap);
    }
}

function updateMazeFacing(rowOffset, columnOffset) {
    if (rowOffset < 0) {
        mazeFacing = 'up';
    } else if (rowOffset > 0) {
        mazeFacing = 'down';
    } else if (columnOffset < 0) {
        mazeFacing = 'left';
    } else if (columnOffset > 0) {
        mazeFacing = 'right';
    }
}

function startMazeWalk() {
    if (MAZE_REDUCED_MOTION) {
        mazeWalkFrame = 0;
        return;
    }

    mazeWalkStartedAt = performance.now();
    if (mazeWalkFrameHandle !== null) {
        return;
    }

    const animate = (now) => {
        const elapsed = now - mazeWalkStartedAt;
        if (!activeGame || state.activeScreen !== 'maze' || elapsed > 260) {
            mazeWalkFrame = 0;
            mazeWalkFrameHandle = null;
            drawMaze();
            return;
        }
        mazeWalkFrame = elapsed < 90 || elapsed >= 180 ? 1 : 0;
        drawMaze();
        mazeWalkFrameHandle = requestAnimationFrame(animate);
    };

    mazeWalkFrameHandle = requestAnimationFrame(animate);
}


function drawMazeRoundedRect(context, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
}

function drawMaze() {
    const context = getMazeContext();
    if (!context) {
        return;
    }

    const pixelSize = mazeCanvas.width;
    const cellSize = pixelSize / mazeGame.size;
    const trailStart = mazeGame.trail?.[0] ?? { row: 1, column: 1 };
    const exitX = (mazeGame.exit.column + 0.5) * cellSize;
    const exitY = (mazeGame.exit.row + 0.5) * cellSize;

    context.clearRect(0, 0, pixelSize, pixelSize);
    context.fillStyle = '#f6f3ea';
    context.fillRect(0, 0, pixelSize, pixelSize);

    mazeGame.grid.forEach((row, rowIndex) => {
        row.forEach((cell, columnIndex) => {
            const x = columnIndex * cellSize;
            const y = rowIndex * cellSize;
            if ((rowIndex + columnIndex) % 2 === 0) {
                context.fillStyle = 'rgba(120, 105, 80, 0.035)';
                context.fillRect(x, y, cellSize, cellSize);
            }
            if (cell === 0 && (rowIndex * 37 + columnIndex * 19 + rowIndex * columnIndex * 3) % 13 === 0) {
                context.fillStyle = 'rgba(54, 44, 74, 0.055)';
                [[0.28, 0.32], [0.68, 0.64]].forEach(([dx, dy]) => {
                    context.beginPath();
                    context.arc(x + dx * cellSize, y + dy * cellSize, cellSize * 0.035, 0, Math.PI * 2);
                    context.fill();
                });
            }
        });
    });

    const glow = context.createRadialGradient(exitX, exitY, cellSize * 0.05, exitX, exitY, cellSize * 0.72);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.4)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    context.fillStyle = glow;
    context.fillRect(exitX - cellSize * 0.72, exitY - cellSize * 0.72, cellSize * 1.44, cellSize * 1.44);

    const trailCells = new Set();
    mazeGame.trail?.forEach(({ row, column }) => {
        const key = `${row}:${column}`;
        if (trailCells.has(key)) {
            return;
        }
        trailCells.add(key);
        const centerX = (column + 0.5) * cellSize;
        const centerY = (row + 0.5) * cellSize;
        context.fillStyle = 'rgba(92, 54, 165, 0.13)';
        context.beginPath();
        context.arc(centerX, centerY, cellSize * 0.17, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = 'rgba(92, 54, 165, 0.25)';
        context.beginPath();
        context.arc(centerX, centerY, cellSize * 0.095, 0, Math.PI * 2);
        context.fill();
    });

    const wallInset = cellSize * 0.045;
    const wallSize = cellSize - wallInset * 2;
    const wallRadius = cellSize * 0.2;
    mazeGame.grid.forEach((row, rowIndex) => {
        row.forEach((cell, columnIndex) => {
            if (cell !== 1) {
                return;
            }
            const x = columnIndex * cellSize + wallInset;
            const y = rowIndex * cellSize + wallInset;
            context.fillStyle = '#202331';
            drawMazeRoundedRect(context, x, y, wallSize, wallSize, wallRadius);
            context.fill();
            context.fillStyle = 'rgba(255, 255, 255, 0.07)';
            drawMazeRoundedRect(
                context,
                x + wallInset * 0.9,
                y + wallInset * 0.9,
                wallSize - wallInset * 1.8,
                wallSize * 0.26,
                wallRadius * 0.55,
            );
            context.fill();
        });
    });

    const startX = (trailStart.column + 0.5) * cellSize;
    const startY = (trailStart.row + 0.5) * cellSize;
    context.fillStyle = 'rgba(92, 54, 165, 0.12)';
    context.beginPath();
    context.arc(startX, startY, cellSize * 0.3, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#5c36a5';
    context.lineWidth = Math.max(1, cellSize * 0.05);
    context.beginPath();
    context.arc(startX, startY, cellSize * 0.21, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = '#5c36a5';
    context.beginPath();
    context.arc(startX, startY, cellSize * 0.05, 0, Math.PI * 2);
    context.fill();

    const doorWidth = cellSize * 0.5;
    const doorHeight = cellSize * 0.66;
    const doorX = exitX - doorWidth / 2;
    const doorY = exitY - doorHeight / 2 + cellSize * 0.04;
    context.fillStyle = '#1b1530';
    drawMazeRoundedRect(
        context,
        doorX - cellSize * 0.035,
        doorY - cellSize * 0.035,
        doorWidth + cellSize * 0.07,
        doorHeight + cellSize * 0.07,
        cellSize * 0.18,
    );
    context.fill();
    context.fillStyle = '#fbbf24';
    drawMazeRoundedRect(context, doorX, doorY, doorWidth, doorHeight, cellSize * 0.13);
    context.fill();
    context.fillStyle = '#fde68a';
    drawMazeRoundedRect(
        context,
        doorX + doorWidth * 0.15,
        doorY + doorHeight * 0.12,
        doorWidth * 0.7,
        doorHeight * 0.22,
        cellSize * 0.06,
    );
    context.fill();
    context.fillStyle = '#1b1530';
    context.beginPath();
    context.arc(exitX + doorWidth * 0.22, exitY + doorHeight * 0.12, Math.max(1, cellSize * 0.045), 0, Math.PI * 2);
    context.fill();

    drawMazeHero(
        context,
        (mazeGame.player.column + 0.5) * cellSize,
        (mazeGame.player.row + 0.5) * cellSize,
        cellSize,
        mazeFacing,
        mazeWalkFrame,
    );
}

function moveMaze(rowOffset, columnOffset) {
    if (!activeGame || state.activeScreen !== 'maze') {
        return;
    }

    updateMazeFacing(rowOffset, columnOffset);
    const moved = moveMazePlayer(mazeGame, rowOffset, columnOffset);
    if (!moved) {
        drawMaze();
        announceMaze(`Movimiento bloqueado. Fila ${mazeGame.player.row + 1}, columna ${mazeGame.player.column + 1}.`);
        return;
    }

    updateMazeHud();
    drawMaze();
    if (mazeGame.won) {
        announceMaze('��Salida encontrada!');
        activeGame = false;
        showResult('victory', {
            timeUsedSeconds: getGlobalElapsedSeconds(state),
            score: 1,
        });
        return;
    }
    startMazeWalk();
    announceMaze(`Fila ${mazeGame.player.row + 1}, columna ${mazeGame.player.column + 1}. Distancia a la salida: ${mazeGame.remainingSteps} pasos.`);
}

function renderTriviaQuestion() {
    if (!triviaGame.questions.length) {
        return;
    }
    const question = triviaGame.questions[triviaGame.currentIndex];
    const difficultyLabels = { easy: 'Fácil', medium: 'Media', hard: 'Difícil' };
    triviaProgress.textContent = `${triviaGame.currentIndex + 1}/${triviaGame.questions.length}`;
    triviaDifficulty.textContent = difficultyLabels[question.difficulty] ?? question.difficulty ?? '—';
    if (triviaCategory) {
        triviaCategory.textContent = question.category || 'General';
    }
    triviaFeedback.textContent = '';
    while (triviaAnswers.firstChild) {
        triviaAnswers.removeChild(triviaAnswers.firstChild);
    }
    triviaGame.answered = false;

    question.answers.forEach((answer, index) => {
        triviaAnswers.appendChild(createTriviaAnswerButton(document, answer, index));
    });

    triviaQuestion.textContent = question.question;

    const firstAnswer = triviaAnswers.querySelector('[data-trivia-answer]');
    if (firstAnswer && activeGame && state.activeScreen === 'trivia') {
        firstAnswer.focus({ preventScroll: true });
    }
}

async function startTrivia() {
    resetTrivia();
    const controller = new AbortController();
    triviaAbortController = controller;

    const questions = await fetchTriviaQuestions(triviaApiUrl, {
        signal: controller.signal,
        recentlySeen: getRecentlySeenQuestions(),
    });

    if (triviaAbortController === controller) {
        triviaAbortController = null;
    }
    if (!activeGame || state.selectedId !== 'trivia' || controller.signal.aborted) {
        return;
    }

    triviaGame.questions = questions;
    rememberTriviaQuestions(questions);
    state.activeScreen = 'trivia';
    setActiveScreen(state.activeScreen, { scroll: false });
    renderTriviaQuestion();
    centerActiveGame();
    startGlobalTimer(state);
    startChallengeIndividualTimer(TRIVIA_TIME_LIMIT_SECONDS);
}

function finishTrivia() {
    if (!activeGame || triviaGame.finished) {
        return;
    }
    triviaGame.finished = true;
    activeGame = false;
    const result = triviaGame.correctAnswers >= 3 ? 'victory' : 'defeat';
    showResult(result, {
        timeUsedSeconds: getGlobalElapsedSeconds(state),
        score: triviaGame.correctAnswers,
    });
}

function resizeSpaceCanvas() {
    if (!spaceCanvas) {
        return;
    }

    const rect = spaceCanvas.getBoundingClientRect();
    if (!rect) {
        return;
    }
    spaceCanvas.width = Math.max(320, Math.round(rect.width));
    spaceCanvas.height = Math.max(280, Math.round(rect.height));
    spaceGame.width = spaceCanvas.width;
    spaceGame.height = spaceCanvas.height;
    spaceGame.ship.x = Math.min(Math.max(spaceGame.ship.radius, spaceGame.ship.x), spaceCanvas.width - spaceGame.ship.radius);
    spaceGame.ship.y = Math.min(Math.max(spaceGame.ship.radius, spaceGame.ship.y), spaceCanvas.height - spaceGame.ship.radius);
}

function spawnSpaceMeteor() {
    const edge = Math.floor(Math.random() * 4);
    const radius = 10 + Math.random() * 9;
    let x;
    let y;

    if (edge === 0) {
        x = Math.random() * spaceGame.width;
        y = -radius;
    } else if (edge === 1) {
        x = spaceGame.width + radius;
        y = Math.random() * spaceGame.height;
    } else if (edge === 2) {
        x = Math.random() * spaceGame.width;
        y = spaceGame.height + radius;
    } else {
        x = -radius;
        y = Math.random() * spaceGame.height;
    }

    const targetX = spaceGame.ship.x + (Math.random() - 0.5) * 100;
    const targetY = spaceGame.ship.y + (Math.random() - 0.5) * 100;
    const angle = Math.atan2(targetY - y, targetX - x);
    const difficulty = getSpaceDifficulty(spaceGame.stage);

    spaceGame.meteors.push({
        x,
        y,
        radius,
        velocityX: Math.cos(angle) * difficulty.meteorSpeed,
        velocityY: Math.sin(angle) * difficulty.meteorSpeed,
        rotation: Math.random() * Math.PI,
    });
}

function spawnSpaceSphere() {
    const radius = 9;
    spaceGame.spheres.push({
        x: radius + Math.random() * (spaceGame.width - radius * 2),
        y: radius + Math.random() * (spaceGame.height - radius * 2),
        radius,
        pulse: Math.random() * Math.PI * 2,
    });
}

function drawSpaceDefender(context) {
    context.clearRect(0, 0, spaceGame.width, spaceGame.height);
    context.fillStyle = '#111827';
    context.fillRect(0, 0, spaceGame.width, spaceGame.height);

    context.fillStyle = 'rgba(196, 240, 91, 0.12)';
    for (let y = 20; y < spaceGame.height; y += 50) {
        context.fillRect(0, y, spaceGame.width, 1);
    }

    context.save();
    context.translate(spaceGame.ship.x, spaceGame.ship.y);
    context.rotate(spaceGame.ship.rotation);
    context.fillStyle = '#c4f05b';
    context.beginPath();
    context.moveTo(18, 0);
    context.lineTo(-12, -12);
    context.lineTo(-7, 0);
    context.lineTo(-12, 12);
    context.closePath();
    context.fill();
    context.restore();

    spaceGame.meteors.forEach((meteor) => {
        context.save();
        context.translate(meteor.x, meteor.y);
        context.rotate(meteor.rotation);
        context.fillStyle = '#ef4444';
        context.beginPath();
        for (let point = 0; point < 8; point += 1) {
            const angle = point * Math.PI / 4;
            const radius = meteor.radius * (point % 2 ? 0.82 : 1.12);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (point === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
        }
        context.closePath();
        context.fill();
        context.restore();
    });

    spaceGame.spheres.forEach((sphere) => {
        context.save();
        context.translate(sphere.x, sphere.y);
        context.scale(1 + Math.sin(sphere.pulse) * 0.08, 1 + Math.sin(sphere.pulse) * 0.08);
        context.fillStyle = '#5eead4';
        context.shadowColor = '#5eead4';
        context.shadowBlur = 14;
        context.beginPath();
        context.arc(0, 0, sphere.radius, 0, Math.PI * 2);
        context.fill();
        context.restore();
    });
}

function finishSpaceVictory() {
    if (!activeGame || spaceGame.finished) {
        return;
    }
    spaceGame.finished = true;
    activeGame = false;
    if (spaceAnimationFrame) {
        window.cancelAnimationFrame(spaceAnimationFrame);
        spaceAnimationFrame = null;
    }
    showResult('victory', {
        timeUsedSeconds: getGlobalElapsedSeconds(state),
        score: spaceGame.score,
    });
}

function finishSpaceDefeat() {
    if (!activeGame || spaceGame.finished) {
        return;
    }
    spaceGame.finished = true;
    activeGame = false;
    if (spaceAnimationFrame) {
        window.cancelAnimationFrame(spaceAnimationFrame);
        spaceAnimationFrame = null;
    }
    showResult('defeat', {
        timeUsedSeconds: getGlobalElapsedSeconds(state),
        score: spaceGame.score,
    });
}

function startSpaceDefender() {
    resetSpaceDefender();
    resizeSpaceCanvas();
    spaceGame.lastMeteorAt = performance.now();
    spaceGame.lastSphereAt = performance.now();
    let previousTime = performance.now();

    const frame = (currentTime) => {
        if (!activeGame || spaceGame.finished) {
            return;
        }

        const deltaSeconds = Math.min((currentTime - previousTime) / 1000, 0.05);
        previousTime = currentTime;
        spaceGame.elapsed += deltaSeconds;
        addSurvivalScore(spaceGame, deltaSeconds);
        if (spaceScore) {
            spaceScore.textContent = Number.isInteger(spaceGame.score)
                ? String(spaceGame.score)
                : spaceGame.score.toFixed(1);
        }
        if (spaceStage) {
            spaceStage.textContent = String(spaceGame.stage);
        }

        const ship = spaceGame.ship;
        let horizontal = 0;
        let vertical = 0;
        horizontal += spaceGame.keys.ArrowRight || spaceGame.keys.KeyD ? 1 : 0;
        horizontal -= spaceGame.keys.ArrowLeft || spaceGame.keys.KeyA ? 1 : 0;
        vertical += spaceGame.keys.ArrowDown || spaceGame.keys.KeyS ? 1 : 0;
        vertical -= spaceGame.keys.ArrowUp || spaceGame.keys.KeyW ? 1 : 0;

        if (horizontal !== 0 && vertical !== 0) {
            horizontal *= Math.SQRT1_2;
            vertical *= Math.SQRT1_2;
        }
        const rotation = getShipRotation(horizontal, vertical);
        if (rotation !== null) {
            ship.rotation = rotation;
        }
        ship.x += horizontal * ship.speed * deltaSeconds;
        ship.y += vertical * ship.speed * deltaSeconds;
        ship.x = Math.min(Math.max(ship.radius, ship.x), spaceGame.width - ship.radius);
        ship.y = Math.min(Math.max(ship.radius, ship.y), spaceGame.height - ship.radius);

        const difficulty = getSpaceDifficulty(spaceGame.stage);
        if (currentTime - spaceGame.lastMeteorAt >= difficulty.meteorInterval) {
            const count = difficulty.meteorCount;
            for (let index = 0; index < count; index += 1) {
                spawnSpaceMeteor();
            }
            spaceGame.lastMeteorAt = currentTime;
        }
        if (currentTime - spaceGame.lastSphereAt >= 1800) {
            spawnSpaceSphere();
            spaceGame.lastSphereAt = currentTime;
        }

        spaceGame.meteors.forEach((meteor) => {
            meteor.x += meteor.velocityX * deltaSeconds;
            meteor.y += meteor.velocityY * deltaSeconds;
            meteor.rotation += deltaSeconds * 1.5;
            if (circleCollision(ship, meteor)) {
                finishSpaceDefeat();
            }
        });
        if (!activeGame) {
            return;
        }
        spaceGame.meteors = spaceGame.meteors.filter((meteor) => (
            meteor.x > -meteor.radius * 2
            && meteor.x < spaceGame.width + meteor.radius * 2
            && meteor.y > -meteor.radius * 2
            && meteor.y < spaceGame.height + meteor.radius * 2
        ));

        const collected = [];
        spaceGame.spheres.forEach((sphere, index) => {
            sphere.pulse += deltaSeconds * 4;
            if (circleCollision(ship, sphere)) {
                collected.push(index);
                spaceGame.score += 1;
            }
        });
        if (collected.length > 0) {
            collected.reverse().forEach((index) => spaceGame.spheres.splice(index, 1));
            updateSpaceStage(spaceGame);
            spaceScore.textContent = String(spaceGame.score);
            spaceStage.textContent = String(spaceGame.stage);
            playInterfaceSound(state.soundEnabled, 'selection');
        }

        drawSpaceDefender(spaceCanvas.getContext('2d'));
        if (spaceGame.score >= 20) {
            finishSpaceVictory();
            return;
        }
        spaceAnimationFrame = window.requestAnimationFrame(frame);
    };

    drawSpaceDefender(spaceCanvas.getContext('2d'));
    spawnSpaceSphere();
    spaceAnimationFrame = window.requestAnimationFrame(frame);
}

function returnToRoulette() {
    if (state.globalTimerRunning) {
        stopGlobalTimer(state);
    }
    resetChallengeView();
    resetRockPaperScissors();
    resetSpaceDefender();
    resetTrivia();
    resetMaze();
    state.selectedId = null;
    selectedPanel.hidden = true;
    spinButton.disabled = state.challenges.every((challenge) => challenge.completed);
    celebrationBadges.hidden = true;
    celebrationTime.hidden = true;
    retryButton.hidden = false;
    state.activeScreen = 'roulette';
    renderProgress();
    setActiveScreen(state.activeScreen);
    updateGlobalTimerDisplay();
}

function showResult(result, details = {}) {
    abortTriviaFetch();
    stopGlobalTimer(state);
    stopIndividualTimer();
    clearRpsTimers();
    if (spaceAnimationFrame) {
        window.cancelAnimationFrame(spaceAnimationFrame);
        spaceAnimationFrame = null;
    }
    activeGame = false;
    individualTimeWrapper.hidden = true;

    const challenge = state.challenges.find((item) => item.id === state.selectedId);
    if (challenge) {
        recordChallengeOutcome(state, challenge.id, result, {
            attemptNumber: challenge.attempts,
            timeUsedSeconds: details.timeUsedSeconds ?? getGlobalElapsedSeconds(state),
            score: details.score ?? null,
        });
    }

    const copy = getResultCopy(result);
    resultCard.dataset.result = result;
    resultEyebrow.textContent = copy.eyebrow;
    resultTitle.textContent = copy.title;
    resultDescription.textContent = copy.description;
    renderRpsResultSummary(details.rpsSummary ?? null);
    celebrationBadges.hidden = true;
    celebrationTime.hidden = true;
    infestMasterBadge.hidden = true;
    speedMasterBadge.hidden = true;
    const completed = state.challenges.filter((item) => item.completed).length;
    const isCelebration = result === 'victory' && completed === 4 && state.infestMasterUnlocked;
    celebrationBadges.hidden = !isCelebration;
    celebrationTime.hidden = !isCelebration;
    retryButton.hidden = isCelebration;
    infestMasterBadge.hidden = !isCelebration || !state.infestMasterUnlocked;
    speedMasterBadge.hidden = !isCelebration || !state.speedMasterUnlocked;
    if (isCelebration) {
        const finalElapsed = getGlobalElapsedSeconds(state);
        resultEyebrow.textContent = '¡Desafío completado!';
        resultTitle.textContent = '¡INFEST MASTER!';
        resultDescription.textContent = 'Has conseguido la victoria en los cuatro juegos.';
        finalTime.textContent = formatTime(finalElapsed);
        infestMasterBadge.dataset.unlocked = 'true';
        speedMasterBadge.dataset.unlocked = state.speedMasterUnlocked ? 'true' : 'false';
        speedMasterBadge.querySelector('span').textContent = state.speedMasterUnlocked
            ? `Desbloqueado · ${formatTime(finalElapsed)}`
            : 'Completa los cuatro juegos en menos de 02:00';
    }
    state.activeScreen = 'result';
    setActiveScreen(state.activeScreen);
    renderProgress();
    playInterfaceSound(state.soundEnabled, result);
}

function abandonActiveChallenge() {
    if (activeGame || countdownInterval) {
        if (activeGame) {
            showResult('abandonment');
            return;
        }
    }
    returnToRoulette();
}

spinButton?.addEventListener('click', spinRoulette);

startButton?.addEventListener('click', () => {
    state.activeScreen = 'instructions';
    setActiveScreen(state.activeScreen);
});

directChallengeButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const challenge = state.challenges.find((item) => item.id === button.dataset.directChallenge);
        if (!challenge) {
            return;
        }
        resetChallengeView();
        renderSelection(challenge);
        state.activeScreen = 'instructions';
        setActiveScreen(state.activeScreen);
        playInterfaceSound(state.soundEnabled, 'selection');
    });
});

backButtons.forEach((button) => {
    button.addEventListener('click', () => {
        if (activeGame || countdownInterval) {
            abandonDialog?.showModal();
        } else {
            returnToRoulette();
        }
    });
});

triviaAnswers?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-trivia-answer]');
    if (!button || !activeGame || triviaGame.finished || triviaGame.answered) {
        return;
    }

    const triviaResult = resolveTriviaAnswer(triviaGame, button.dataset.triviaAnswer);
    if (!triviaResult) {
        return;
    }

    button.classList.add('is-selected');
    triviaAnswers.querySelectorAll('[data-trivia-answer]').forEach((answerButton) => {
        answerButton.disabled = true;
        if (answerButton.dataset.triviaAnswer === triviaResult.correctAnswer) {
            answerButton.classList.add('is-correct');
        }
    });
    if (!triviaResult.correct) {
        button.classList.add('is-wrong');
        triviaFeedback.textContent = `Incorrecto. Respuesta correcta: ${triviaResult.correctAnswer}`;
        playInterfaceSound(state.soundEnabled, 'defeat');
    } else {
        triviaFeedback.textContent = '¡Respuesta correcta!';
        playInterfaceSound(state.soundEnabled, 'selection');
    }

    window.setTimeout(() => {
        if (!activeGame || state.activeScreen !== 'trivia' || state.selectedId !== 'trivia') {
            return;
        }
        if (triviaGame.correctAnswers >= 3) {
            finishTrivia();
            return;
        }
        triviaGame.currentIndex += 1;
        if (triviaGame.currentIndex >= triviaGame.questions.length) {
            finishTrivia();
            return;
        }
        renderTriviaQuestion();
    }, 850);
});

window.addEventListener('keydown', (event) => {
    if (activeGame && state.activeScreen === 'trivia' && !event.repeat) {
        const triviaKeyIndexes = {
            Digit1: 0,
            Digit2: 1,
            Digit3: 2,
            Digit4: 3,
            Numpad1: 0,
            Numpad2: 1,
            Numpad3: 2,
            Numpad4: 3,
            KeyA: 0,
            KeyB: 1,
            KeyC: 2,
            KeyD: 3,
        };
        const answerIndex = triviaKeyIndexes[event.code];
        if (answerIndex !== undefined) {
            event.preventDefault();
            const buttons = triviaAnswers.querySelectorAll('[data-trivia-answer]');
            const target = buttons[answerIndex];
            if (target && !target.disabled) {
                target.click();
            }
            return;
        }
    }

    if (!activeGame || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) {
        return;
    }
    if (spaceGame && state.activeScreen === 'space-defender') {
        spaceGame.keys[event.code] = true;
        event.preventDefault();
    }
    if (state.activeScreen === 'maze') {
        const mazeDirections = {
            ArrowUp: [-1, 0],
            KeyW: [-1, 0],
            ArrowDown: [1, 0],
            KeyS: [1, 0],
            ArrowLeft: [0, -1],
            KeyA: [0, -1],
            ArrowRight: [0, 1],
            KeyD: [0, 1],
        };
        const direction = mazeDirections[event.code];
        if (direction) {
            moveMaze(...direction);
            event.preventDefault();
        }
    }
});

window.addEventListener('keyup', (event) => {
    if (spaceGame) {
        spaceGame.keys[event.code] = false;
    }
});

spaceControlButtons.forEach((button) => {
    const control = button.dataset.spaceControl;
    const keyMap = {
        up: 'ArrowUp',
        down: 'ArrowDown',
        left: 'ArrowLeft',
        right: 'ArrowRight',
    };
    const key = keyMap[control];

    const press = (event) => {
        event.preventDefault();
        if (activeGame && state.activeScreen === 'space-defender') {
            spaceGame.keys[key] = true;
        }
    };
    const release = (event) => {
        event.preventDefault();
        spaceGame.keys[key] = false;
    };

    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointerleave', release);
    button.addEventListener('pointercancel', release);
});

mazeControlButtons.forEach((button) => {
    const directions = {
        up: [-1, 0],
        down: [1, 0],
        left: [0, -1],
        right: [0, 1],
    };
    const direction = directions[button.dataset.mazeControl];
    let holdDelay = null;
    let holdInterval = null;

    const stopHolding = () => {
        if (holdDelay) {
            window.clearTimeout(holdDelay);
            holdDelay = null;
        }
        if (holdInterval) {
            window.clearInterval(holdInterval);
            holdInterval = null;
        }
        button.classList.remove('is-pressed');
    };

    button.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        if (!direction) {
            return;
        }
        stopHolding();
        button.classList.add('is-pressed');
        moveMaze(...direction);
        holdDelay = window.setTimeout(() => {
            holdInterval = window.setInterval(() => moveMaze(...direction), 120);
        }, 280);
    });
    button.addEventListener('pointerup', stopHolding);
    button.addEventListener('pointerleave', stopHolding);
    button.addEventListener('pointercancel', stopHolding);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
});

window.addEventListener('resize', () => {
    resizeSpaceCanvas();
    resizeMazeCanvas();
    drawMaze();
});

beginButton?.addEventListener('click', () => {
    beginButton.hidden = true;
    instructionsScreen.querySelectorAll('[data-instructions-content]').forEach((element) => {
        element.hidden = true;
    });
    countdownPanel.hidden = false;

    const sequence = ['3', '2', '1', 'Inicio'];
    let index = 0;
    countdown.hidden = false;
    countdown.textContent = sequence[index];
    playInterfaceSound(state.soundEnabled, 'countdown');

    countdownInterval = window.setInterval(() => {
        index += 1;
        if (index >= sequence.length) {
            window.clearInterval(countdownInterval);
            countdownInterval = null;
            countdown.textContent = 'Minijuego listo';
            activeGame = true;
            playInterfaceSound(state.soundEnabled, 'start');

            const selectedChallenge = state.challenges.find((challenge) => (
                challenge.id === state.selectedId
            ));
            if (selectedChallenge) {
                registerChallengeAttempt(state, selectedChallenge.id);
            }

            const individualSeconds = selectedChallenge?.id === 'trivia'
                ? TRIVIA_TIME_LIMIT_SECONDS
                : selectedChallenge?.id === 'maze'
                    ? MAZE_TIME_LIMIT_SECONDS
                    : 30;
            individualTimeWrapper.hidden = false;
            document.querySelectorAll('[data-individual-time]').forEach((element) => {
                element.textContent = `${individualSeconds}s`;
            });

            if (selectedChallenge?.id === 'rock-paper-scissors') {
                resetRockPaperScissors();
                state.activeScreen = 'rock-paper-scissors';
                setActiveScreen(state.activeScreen, { scroll: false });
                startRpsRound();
            }
            if (selectedChallenge?.id === 'space-defender') {
                resetSpaceDefender();
                state.activeScreen = 'space-defender';
                setActiveScreen(state.activeScreen, { scroll: false });
                startSpaceDefender();
            }
            if (selectedChallenge?.id === 'trivia') {
                resetTrivia();
                state.activeScreen = 'trivia';
                setActiveScreen(state.activeScreen, { scroll: false });
                startTrivia();
            }
            if (selectedChallenge?.id === 'maze') {
                resetMaze();
                state.activeScreen = 'maze';
                setActiveScreen(state.activeScreen, { scroll: false });
                resizeMazeCanvas();
                drawMaze();
                mazeCanvas?.focus({ preventScroll: true });
            }

            centerActiveGame();

            if (selectedChallenge?.id !== 'trivia') {
                startGlobalTimer(state);
                startChallengeIndividualTimer(individualSeconds);
            }
            return;
        }

        countdown.textContent = sequence[index];
        playInterfaceSound(state.soundEnabled, 'countdown');
    }, 700);
});

rpsChoiceButtons.forEach((button) => {
    button.addEventListener('click', () => {
        handleRpsChoice(button.dataset.rpsChoice);
    });
});

rpsDifficultyButtons.forEach((button) => {
    button.addEventListener('click', () => {
        if (activeGame && rpsGame.locked) {
            return;
        }
        rpsDifficulty = button.dataset.rpsDifficulty;
        setRockPaperScissorsDifficulty(rpsGame, rpsDifficulty);
        renderRpsDifficulty();
        playInterfaceSound(state.soundEnabled, 'selection');
        button.focus({ preventScroll: true });
    });
});

document.addEventListener('keydown', (event) => {
    if (state.activeScreen !== 'rock-paper-scissors' || !activeGame) {
        return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    const shortcuts = {
        1: 'rock',
        p: 'rock',
        2: 'paper',
        a: 'paper',
        3: 'scissors',
        t: 'scissors',
    };
    const shortcutChoice = shortcuts[event.key.toLowerCase()];
    if (shortcutChoice) {
        event.preventDefault();
        handleRpsChoice(shortcutChoice);
        return;
    }

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        const buttons = Array.from(rpsChoiceButtons);
        const currentIndex = buttons.indexOf(document.activeElement);
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = currentIndex < 0
            ? 0
            : (currentIndex + direction + buttons.length) % buttons.length;
        buttons[nextIndex]?.focus({ preventScroll: true });
    }
});

soundButton?.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    renderSoundButton();
    playInterfaceSound(state.soundEnabled, 'selection');
});

resetProgressButton?.addEventListener('click', () => {
    if (!window.confirm('¿Reiniciar todo tu progreso de Ultimate Challenge?')) {
        return;
    }

    const fresh = createRouletteState();
    Object.keys(state).forEach((key) => {
        delete state[key];
    });
    Object.assign(state, fresh);
    activeGame = false;
    returnToRoulette();
});

retryButton?.addEventListener('click', () => {
    resetChallengeView();
    resetRockPaperScissors();
    resetSpaceDefender();
    resetTrivia();
    resetMaze();
    state.activeScreen = 'instructions';
    setActiveScreen(state.activeScreen);
    beginButton?.click();
});

returnButtons.forEach((button) => {
    button.addEventListener('click', returnToRoulette);
});

abandonDialog?.addEventListener('close', () => {
    if (abandonDialog.returnValue !== 'confirm') {
        return;
    }

    if (activeGame) {
        showResult('abandonment');
    } else {
        returnToRoulette();
    }
});

window.setInterval(updateGlobalTimerDisplay, 250);

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') {
        return;
    }
    if (!activeGame) {
        if (countdownInterval) {
            returnToRoulette();
        }
        return;
    }

    abortTriviaFetch();
    const elapsed = stopGlobalTimer(state);
    stopIndividualTimer();

    const challenge = state.challenges.find((item) => item.id === state.selectedId);
    if (challenge) {
        recordChallengeOutcome(state, challenge.id, 'abandonment', {
            attemptNumber: challenge.attempts,
            timeUsedSeconds: elapsed,
        });
    }
    activeGame = false;
    individualTimeWrapper.hidden = true;
    returnToRoulette();
});

updateGlobalTimerDisplay();
renderProgress();
renderSoundButton();
resetRpsInterface();
if (spinButton && state.challenges.every((challenge) => challenge.completed)) {
    spinButton.disabled = true;
}
