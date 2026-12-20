const challengeInstructions = {
    'rock-paper-scissors': {
        objective: 'Consigue dos victorias antes de que se agoten las rondas o los 30 segundos.',
        controls: 'Elige con el mouse o las teclas 1/2/3 (o P/A/T) antes de que acabe el tiempo de ronda.',
        time: 30,
    },
    'space-defender': {
        objective: 'Alcanza 20 puntos esquivando meteoritos y reuniendo esferas.',
        controls: 'Mueve la nave con las teclas o los controles táctiles.',
        time: 30,
    },
    trivia: {
        objective: 'Responde correctamente al menos tres de cinco preguntas.',
        controls: 'Elige una de las cuatro respuestas con el mouse, las teclas 1-4 o A-D.',
        time: 30,
    },
    maze: {
        objective: 'Encuentra la salida del laberinto antes de que termine el tiempo.',
        controls: 'Muévete con las flechas del teclado o los controles táctiles.',
        time: 30,
    },
};

export function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = safeSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export function getChallengeInstructions(challengeId) {
    return challengeInstructions[challengeId] ?? {
        objective: 'Completa la condición principal antes de que termine el tiempo.',
        controls: 'Los controles se mostrarán al iniciar el minijuego.',
        time: 30,
    };
}

export function getResultCopy(result) {
    if (result === 'abandonment') {
        return {
            eyebrow: 'Intento finalizado',
            title: 'Desafío abandonado',
            description: 'El abandono quedó registrado. Puedes volver a intentarlo más tarde.',
        };
    }

    return result === 'victory'
        ? {
            eyebrow: 'Desafío superado',
            title: '¡Victoria!',
            description: 'El desafío queda registrado como completado.',
        }
        : {
            eyebrow: 'Desafío no superado',
            title: 'Derrota',
            description: 'Puedes reintentar el desafío o volver a la ruleta.',
        };
}

let sharedAudioContext = null;

function getAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
        return null;
    }

    if (!sharedAudioContext) {
        sharedAudioContext = new AudioContext();
    }

    if (sharedAudioContext.state === 'suspended') {
        sharedAudioContext.resume().catch(() => {});
    }

    return sharedAudioContext;
}

export function playInterfaceSound(enabled, type = 'selection') {
    if (!enabled || typeof window === 'undefined') {
        return;
    }

    const context = getAudioContext();
    if (!context) {
        return;
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const frequencies = { countdown: 330, start: 520, victory: 660, defeat: 180, selection: 440 };
    const now = context.currentTime;

    oscillator.type = type === 'victory' ? 'triangle' : 'sine';
    oscillator.frequency.value = frequencies[type] ?? frequencies.selection;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
    oscillator.addEventListener('ended', () => {
        oscillator.disconnect();
        gain.disconnect();
    });
}
