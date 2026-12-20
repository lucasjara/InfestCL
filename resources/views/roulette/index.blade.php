@extends('layouts.base')

@section('title', 'Ultimate Challenge | INFEST Chile')

@section('meta_description', 'Supera cuatro desafíos en INFEST Ultimate Challenge.')

@section('navigation')
    <x-experience-navigation />
@endsection

@section('styles')
    .roulette-page {
        min-height: calc(100vh - 130px);
        padding-block: clamp(.75rem, 2.2vw, 1.4rem);
        background:
            radial-gradient(circle at 12% 15%, rgb(196 240 91 / 10%), transparent 24rem),
            radial-gradient(circle at 88% 75%, rgb(92 54 165 / 12%), transparent 28rem);
        position: relative;
    }

    .roulette-heading {
        display: flex;
        align-items: end;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: .65rem;
    }

    .roulette-heading p,
    .roulette-instructions-kicker {
        margin: 0 0 .25rem;
        color: var(--muted);
        font-size: .64rem;
        font-weight: 850;
        letter-spacing: .1em;
        text-transform: uppercase;
    }

    .roulette-heading h1 {
        max-width: 540px;
        margin: 0;
        font-size: clamp(1.5rem, 3.8vw, 2.5rem);
        letter-spacing: -.055em;
        line-height: .98;
    }

    .roulette-completed-box {
        position: absolute;
        top: clamp(.75rem, 2.2vw, 1.4rem);
        right: max(.75rem, calc((100% - 1020px) / 2));
        z-index: 2;
        min-width: 124px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: .45rem;
        padding: .4rem .55rem .4rem .5rem;
        border: 1px solid rgb(92 54 165 / 20%);
        border-radius: 11px;
        background: var(--surface);
        box-shadow: 0 8px 22px rgb(23 21 27 / 7%);
        text-align: right;
    }

    .roulette-completed-box span {
        position: relative;
        padding-left: .45rem;
        color: var(--muted);
        font-size: .58rem;
        font-weight: 800;
        text-transform: uppercase;
        text-align: left;
        line-height: 1.15;
    }

    .roulette-completed-box span::before {
        content: "";
        position: absolute;
        left: 0;
        top: 0;
        width: 3px;
        height: 100%;
        border-radius: 999px;
        background: var(--accent);
    }

    .roulette-completed-box strong {
        color: var(--ink);
        font-size: 1.05rem;
        font-variant-numeric: tabular-nums;
        line-height: 1;
    }

    .roulette-completed-box .roulette-effective-time {
        padding-left: .5rem;
        border-left: 1px solid var(--line);
        text-align: right;
    }

    .roulette-completed-box .roulette-effective-time span {
        padding-left: 0;
    }

    .roulette-completed-box .roulette-effective-time span::before {
        display: none;
    }

    .roulette-completed-box .roulette-effective-time strong {
        display: block;
        margin-top: .1rem;
        font-size: .82rem;
    }

    .roulette-layout {
        display: grid;
        grid-template-columns: minmax(280px, 1fr) minmax(250px, 300px);
        align-items: start;
        gap: clamp(.9rem, 3vw, 2rem);
    }

    .roulette-stage {
        position: relative;
        display: grid;
        justify-items: center;
        gap: .65rem;
        padding-top: .15rem;
    }

    .roulette-stage::before {
        position: absolute;
        z-index: 3;
        top: -8px;
        left: 50%;
        width: 18px;
        height: 28px;
        transform: translateX(-50%);
        border-radius: 3px 3px 9px 9px;
        background: var(--accent, #c4f05b);
        box-shadow: 0 4px 12px rgb(0 0 0 / 20%);
        content: '';
        clip-path: polygon(50% 100%, 0 0, 100% 0);
    }

    .roulette-wheel {
        position: relative;
        width: min(330px, 64vw);
        aspect-ratio: 1;
        border: 8px solid var(--surface);
        border-radius: 50%;
        background: conic-gradient(
            from -45deg,
            #ef4444 0deg 90deg,
            #5c36a5 90deg 180deg,
            #22c55e 180deg 270deg,
            #eab308 270deg 360deg
        );
        box-shadow: 0 14px 38px rgb(23 21 27 / 16%);
        transform: rotate(0deg);
        transition: transform 1.8s cubic-bezier(.12, .65, .16, 1);
    }

    .roulette-wheel::before {
        position: absolute;
        inset: 28%;
        border: 5px solid var(--surface);
        border-radius: 50%;
        background: var(--paper);
        box-shadow: 0 0 0 1px var(--line);
        content: '';
    }


    .roulette-label {
        position: absolute;
        z-index: 1;
        display: grid;
        width: 24%;
        height: 24%;
        place-items: center;
        border-radius: 50%;
        color: #fff;
        font-size: clamp(.55rem, 1.2vw, .72rem);
        font-weight: 900;
        text-align: center;
    }

    .roulette-label:nth-child(1) { top: 7%; left: 38%; }
    .roulette-label:nth-child(2) { top: 38%; right: 7%; }
    .roulette-label:nth-child(3) { bottom: 7%; left: 38%; }
    .roulette-label:nth-child(4) { top: 38%; left: 7%; }

    .roulette-label img {
        width: clamp(24px, 4vw, 38px);
        aspect-ratio: 1;
        object-fit: contain;
        filter: drop-shadow(0 5px 10px rgb(0 0 0 / 25%));
        transform: rotate(var(--roulette-counter-rotation, 0deg));
        transition: transform 1.8s cubic-bezier(.12, .65, .16, 1);
    }

    .roulette-control,
    .roulette-primary-button,
    .roulette-secondary-button {
        min-height: 42px;
        padding-inline: .9rem;
        border-radius: 999px;
        font: inherit;
        font-size: .85rem;
        font-weight: 850;
        cursor: pointer;
    }

    .roulette-control,
    .roulette-primary-button {
        border: 0;
        background: var(--contrast-bg);
        color: var(--contrast-fg);
    }

    .roulette-stage-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: .5rem;
    }

    .roulette-control:disabled {
        cursor: wait;
        opacity: .65;
    }

    .roulette-secondary-button {
        border: 1px solid var(--line);
        background: var(--surface);
        color: var(--ink);
        text-decoration: none;
    }

    .roulette-panel {
        display: grid;
        gap: .7rem;
        min-height: 0;
        align-content: start;
    }

    .roulette-selected-card,
    .roulette-status-card,
    .roulette-instructions-card {
        border: 1px solid var(--line);
        border-radius: 16px;
        background: var(--surface);
        box-shadow: 0 12px 32px rgb(23 21 27 / 7%);
    }

    .roulette-selected-card {
        padding: .9rem;
    }

    .roulette-selected-card span {
        color: var(--muted);
        font-size: .62rem;
        font-weight: 850;
        letter-spacing: .08em;
        text-transform: uppercase;
    }

    .roulette-selected-card h2 {
        margin: .25rem 0 .65rem;
        font-size: clamp(1.1rem, 3vw, 1.5rem);
        letter-spacing: -.04em;
    }

    .roulette-selected-image {
        width: 100%;
        height: 150px;
        object-fit: contain;
        margin-bottom: .6rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--selected-challenge-color, var(--paper));
    }

    .roulette-selected-card p {
        margin: 0 0 .65rem;
        color: var(--muted);
        font-size: .78rem;
        line-height: 1.45;
    }

    .roulette-status-card {
        width: min(280px, 100%);
        padding: .55rem .75rem;
    }

    .roulette-status-list {
        display: grid;
        gap: .25rem;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .roulette-status-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-block: .32rem;
        border-bottom: 1px solid var(--line);
        font-size: .72rem;
    }

    .roulette-status-item:last-child {
        border-bottom: 0;
    }

    .roulette-status-item strong {
        color: var(--muted);
        font-size: .62rem;
        text-transform: uppercase;
    }

    .roulette-status-item[data-status="completed"] strong {
        color: #15803d;
    }

    .roulette-hud {
        width: fit-content;
        display: grid;
        grid-template-columns: repeat(2, max-content);
        column-gap: .55rem;
        margin-bottom: .55rem;
        padding: .3rem .45rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--surface);
        box-shadow: 0 8px 22px rgb(23 21 27 / 5%);
    }

    .roulette-hud div {
        display: grid;
        gap: .1rem;
        padding: .1rem .2rem;
    }

    .roulette-hud span {
        color: var(--muted);
        font-size: .58rem;
        font-weight: 750;
        text-transform: uppercase;
    }

    .roulette-hud strong {
        font-variant-numeric: tabular-nums;
        font-size: 1rem;
    }

    [data-game-hud] {
        width: min(100% - 1.5rem, 980px);
        margin-inline: auto;
        margin-bottom: .55rem;
        display: flex;
        justify-content: center;
    }

    [data-game-hud][hidden],
    [data-individual-time-wrapper][hidden] {
        display: none;
    }

    .roulette-sound-button {
        grid-column: 1 / -1;
        min-height: 34px;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--paper);
        color: var(--ink);
        font: inherit;
        font-size: .68rem;
        font-weight: 800;
        cursor: pointer;
    }

    .roulette-instructions-card {
        max-width: 660px;
        margin-inline: auto;
        padding: clamp(.8rem, 2.5vw, 1.2rem);
        text-align: center;
        min-height: 0;
        align-content: center;
    }

    .roulette-instructions-card h1 {
        margin: 0 0 .5rem;
        font-size: clamp(1.45rem, 4.5vw, 2.5rem);
        letter-spacing: -.055em;
        line-height: 1;
    }

    .roulette-instructions-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .5rem;
        margin-block: 1rem;
    }

    .roulette-instruction {
        min-height: 78px;
        padding: .65rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
    }

    .roulette-instruction span {
        display: block;
        margin-bottom: .25rem;
        color: var(--violet);
        font-size: .58rem;
        font-weight: 850;
        text-transform: uppercase;
    }

    .roulette-instruction p {
        margin: 0;
        font-size: .74rem;
        line-height: 1.35;
    }

    .roulette-instructions-actions {
        display: flex;
        justify-content: center;
        gap: .5rem;
    }

    .roulette-countdown {
        display: grid;
        min-height: 150px;
        place-items: center;
        color: var(--violet);
        font-size: clamp(2.8rem, 10vw, 5.5rem);
        font-weight: 950;
        line-height: 1;
    }

    .roulette-result-card {
        max-width: 560px;
        margin-inline: auto;
        padding: clamp(1.1rem, 3.2vw, 1.7rem);
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--surface);
        box-shadow: 0 16px 44px rgb(23 21 27 / 9%);
        text-align: center;
    }

    .roulette-result-card[data-result="victory"] { border-color: rgb(34 197 94 / 55%); }
    .roulette-result-card[data-result="defeat"] { border-color: rgb(239 68 68 / 45%); }

    .roulette-result-card h1 {
        margin: .25rem 0 .5rem;
        font-size: clamp(1.8rem, 6vw, 3.2rem);
        letter-spacing: -.06em;
    }

    .roulette-result-card p { margin: 0 0 .9rem; color: var(--muted); font-size: .85rem; }

    .roulette-direct-selector {
        margin-top: .9rem;
        padding-top: .75rem;
        border-top: 1px solid var(--line);
    }

    .roulette-direct-selector > span {
        display: block;
        margin-bottom: .45rem;
        color: var(--muted);
        font-size: .64rem;
        font-weight: 850;
        letter-spacing: .08em;
        text-transform: uppercase;
    }

    .roulette-direct-games {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .4rem;
    }

    .roulette-direct-game {
        min-height: 44px;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--surface-strong, var(--surface));
        color: var(--ink);
        font-size: .82rem;
        font-weight: 800;
        cursor: pointer;
    }

    .roulette-direct-game[data-completed="true"] {
        border-color: rgb(34 197 94 / 55%);
        color: #15803d;
    }

    .roulette-direct-game:disabled {
        opacity: .55;
        cursor: not-allowed;
    }

    .roulette-badges {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .5rem;
        margin: .75rem 0 .9rem;
    }

    [data-celebration-badges][hidden],
    [data-infest-master-badge][hidden],
    [data-speed-master-badge][hidden],
    [data-direct-selector][hidden] {
        display: none !important;
    }

    .roulette-badge {
        min-height: 88px;
        display: grid;
        place-items: center;
        align-content: center;
        gap: .25rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: rgb(255 255 255 / 35%);
        opacity: .45;
    }

    .roulette-badge[data-unlocked="true"] {
        border-color: rgb(196 240 91 / 75%);
        background: rgb(196 240 91 / 12%);
        opacity: 1;
        box-shadow: 0 12px 34px rgb(196 240 91 / 12%);
    }

    .roulette-badge strong {
        font-size: .82rem;
    }

    .roulette-badge span {
        color: var(--muted);
        font-size: .68rem;
    }

    .roulette-result-actions {
        display: flex;
        justify-content: center;
        gap: .5rem;
    }

    .roulette-confirmation {
        width: min(440px, calc(100vw - 2rem));
        border: 1px solid var(--line);
        border-radius: 20px;
        background: var(--surface);
        color: var(--ink);
        box-shadow: 0 24px 80px rgb(0 0 0 / 25%);
    }

    .roulette-confirmation::backdrop {
        background: rgb(23 21 27 / 55%);
        backdrop-filter: blur(4px);
    }

    .roulette-confirmation-inner { padding: 1.25rem; }

    .roulette-confirmation-actions {
        display: flex;
        justify-content: flex-end;
        gap: .75rem;
        margin-top: 1.25rem;
    }

    .space-defender-card {
        max-width: 920px;
        margin-inline: auto;
        padding: clamp(.75rem, 2vw, 1rem);
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--surface);
        box-shadow: 0 14px 40px rgb(23 21 27 / 8%);
        text-align: center;
    }

    .space-defender-card h1 {
        margin: 0;
        font-size: clamp(1.3rem, 3.5vw, 2rem);
        letter-spacing: -.04em;
    }

    .space-defender-hud {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .5rem;
        margin: .65rem 0;
    }

    .space-defender-hud div {
        padding: .45rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
    }

    .space-defender-hud span {
        display: block;
        color: var(--muted);
        font-size: .6rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .space-defender-hud strong {
        font-size: 1.05rem;
    }

    .space-defender-stage {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: clamp(.65rem, 2vw, 1rem);
    }

    .space-defender-canvas {
        width: 100%;
        height: min(480px, 58vh);
        display: block;
        border: 1px solid rgb(196 240 91 / 35%);
        border-radius: 14px;
        background: #111827;
        touch-action: none;
    }

    .space-defender-controls {
        display: grid;
        grid-template-columns: repeat(3, 48px);
        grid-template-rows: repeat(2, 48px);
        justify-content: center;
        gap: .35rem;
    }

    .space-defender-control {
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--paper);
        color: var(--ink);
        font-size: 1rem;
        font-weight: 900;
        touch-action: none;
        user-select: none;
    }

    .space-defender-control[data-space-control="up"] { grid-column: 2; grid-row: 1; }
    .space-defender-control[data-space-control="left"] { grid-column: 1; grid-row: 2; }
    .space-defender-control[data-space-control="down"] { grid-column: 2; grid-row: 2; }
    .space-defender-control[data-space-control="right"] { grid-column: 3; grid-row: 2; }

    .maze-card {
        max-width: 640px;
        margin-inline: auto;
        padding: clamp(.65rem, 1.8vw, .8rem);
        border: 1px solid var(--line);
        border-radius: 16px;
        background: var(--surface);
        box-shadow: 0 14px 40px rgb(23 21 27 / 8%);
        text-align: center;
    }

    .maze-card h1 {
        margin: .15rem 0 .45rem;
        font-size: clamp(1.05rem, 2.6vw, 1.4rem);
        letter-spacing: -.03em;
    }

    .maze-hud {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .4rem;
        margin-bottom: .55rem;
    }

    .maze-hud div {
        padding: .38rem;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--paper);
    }

    .maze-hud span {
        display: block;
        color: var(--muted);
        font-size: .6rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .maze-hud strong {
        font-size: .92rem;
    }

    .maze-stage {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        justify-items: center;
        gap: clamp(.55rem, 1.8vw, .9rem);
    }

    .maze-canvas {
        width: min(460px, 100%, 42vh);
        height: auto;
        aspect-ratio: 1;
        display: block;
        margin-inline: auto;
        border: 2px solid var(--line);
        border-radius: 14px;
        background: var(--paper);
        touch-action: none;
    }

    .maze-control.is-pressed {
        background: var(--contrast-bg);
        color: var(--contrast-fg);
    }

    .maze-sr-status {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }

    .maze-controls {
        margin: 0;
        display: grid;
        grid-template-columns: repeat(3, 38px);
        grid-template-rows: repeat(2, 38px);
        justify-content: center;
        gap: .25rem;
    }

    .maze-control {
        border: 1px solid var(--line);
        border-radius: 9px;
        background: var(--paper);
        color: var(--ink);
        font-size: 1rem;
        font-weight: 900;
        touch-action: none;
        user-select: none;
    }

    .maze-control[data-maze-control="up"] { grid-column: 2; grid-row: 1; }
    .maze-control[data-maze-control="left"] { grid-column: 1; grid-row: 2; }
    .maze-control[data-maze-control="down"] { grid-column: 2; grid-row: 2; }
    .maze-control[data-maze-control="right"] { grid-column: 3; grid-row: 2; }

    .trivia-card {
        max-width: 660px;
        margin-inline: auto;
        padding: clamp(.8rem, 2.5vw, 1.2rem);
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--surface);
        box-shadow: 0 14px 40px rgb(23 21 27 / 8%);
        text-align: center;
    }

    .trivia-card h1 {
        margin: .25rem 0 .65rem;
        font-size: clamp(1.2rem, 3.8vw, 1.9rem);
        letter-spacing: -.04em;
    }

    .trivia-hud {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: .5rem;
        margin-bottom: .65rem;
    }

    .trivia-hud div {
        padding: .45rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
    }

    .trivia-hud span {
        display: block;
        color: var(--muted);
        font-size: .6rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .trivia-hud strong {
        font-size: 1rem;
    }

    .trivia-answers {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .5rem;
    }

    .trivia-answer {
        min-height: 58px;
        padding: .4rem .6rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
        color: var(--ink);
        font: inherit;
        font-size: .82rem;
        font-weight: 800;
        cursor: pointer;
    }

    .trivia-answer span {
        display: inline-grid;
        width: 24px;
        height: 24px;
        margin-right: .4rem;
        place-items: center;
        border-radius: 50%;
        background: var(--violet);
        color: white;
        font-size: .72rem;
    }

    .trivia-answer.is-correct {
        border-color: rgb(34 197 94 / 70%);
        background: rgb(34 197 94 / 12%);
    }

    .trivia-answer.is-selected {
        box-shadow: 0 0 0 2px var(--violet);
    }

    .trivia-answer.is-wrong {
        border-color: rgb(239 68 68 / 70%);
        background: rgb(239 68 68 / 12%);
    }

    .trivia-answer:disabled {
        cursor: default;
    }

    .trivia-feedback {
        min-height: 20px;
        margin: .65rem 0 0;
        font-size: .82rem;
        font-weight: 850;
    }

    .rps-card {
        position: relative;
        overflow: hidden;
        max-width: 660px;
        margin-inline: auto;
        padding: clamp(.8rem, 2.5vw, 1.2rem);
        border: 1px solid var(--line);
        border-radius: 18px;
        background: var(--surface);
        box-shadow: 0 14px 40px rgb(23 21 27 / 8%);
        text-align: center;
    }

    .rps-card h1 {
        margin: 0;
        font-size: clamp(1.4rem, 3.8vw, 2.2rem);
        letter-spacing: -.04em;
    }

    .rps-difficulty {
        display: grid;
        gap: .35rem;
        justify-items: center;
        margin: .65rem 0;
    }

    .rps-difficulty-label {
        color: var(--muted);
        font-size: .6rem;
        font-weight: 800;
        letter-spacing: .04em;
        text-transform: uppercase;
    }

    .rps-difficulty-options {
        display: inline-flex;
        gap: .2rem;
        padding: .2rem;
        border: 1px solid var(--line);
        border-radius: 999px;
        background: var(--paper);
    }

    .rps-difficulty-options button {
        padding: .3rem .65rem;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--muted);
        font: inherit;
        font-size: .7rem;
        font-weight: 800;
        cursor: pointer;
    }

    .rps-difficulty-options button[aria-pressed="true"] {
        background: var(--contrast-bg);
        color: var(--contrast-fg);
    }

    .rps-difficulty-description {
        min-height: 1rem;
        margin: 0;
        color: var(--muted);
        font-size: .68rem;
    }

    .rps-scoreboard {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: .4rem;
        margin: .65rem 0;
    }

    .rps-score {
        padding: .45rem .3rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
    }

    .rps-score span {
        display: block;
        color: var(--muted);
        font-size: .56rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .rps-score strong {
        display: block;
        margin-top: .1rem;
        font-size: 1.1rem;
        font-variant-numeric: tabular-nums;
    }

    .rps-pips {
        display: flex;
        justify-content: center;
        gap: .18rem;
        margin-top: .25rem;
    }

    .rps-pips i {
        display: block;
        width: .34rem;
        height: .34rem;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: transparent;
    }

    .rps-pips i.is-won {
        border-color: #22c55e;
        background: #22c55e;
    }

    .rps-score[data-side="computer"] .rps-pips i.is-won {
        border-color: #ef4444;
        background: #ef4444;
    }

    .rps-round-clock {
        display: flex;
        align-items: center;
        gap: .5rem;
        margin: 0 0 .65rem;
        padding: .35rem .55rem;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--paper);
    }

    .rps-round-label {
        color: var(--muted);
        font-size: .58rem;
        font-weight: 800;
        text-transform: uppercase;
        white-space: nowrap;
    }

    .rps-round-track {
        flex: 1;
        height: .34rem;
        overflow: hidden;
        border-radius: 999px;
        background: var(--line);
    }

    .rps-round-fill {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        background: #5c36a5;
        transition: width .1s linear;
    }

    .rps-round-clock.is-urgent .rps-round-fill {
        background: #ef4444;
    }

    .rps-round-timer {
        min-width: 2rem;
        font-size: .76rem;
        font-variant-numeric: tabular-nums;
        text-align: right;
    }

    .rps-choices {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: stretch;
        gap: .45rem;
        margin-bottom: .55rem;
    }

    .rps-versus {
        display: grid;
        place-items: center;
        color: var(--muted);
        font-size: .62rem;
        font-weight: 900;
        letter-spacing: .06em;
    }

    .rps-choice,
    .rps-actions {
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
    }

    .rps-choice {
        min-height: 84px;
    }

    .rps-choice span {
        display: block;
        font-size: 1.6rem;
        line-height: 1;
    }

    .rps-choice strong {
        display: block;
        margin-top: .4rem;
        color: var(--muted);
        font-size: .62rem;
        text-transform: uppercase;
    }

    .rps-choice:disabled {
        cursor: wait;
        opacity: .55;
    }

    .rps-choice-panel {
        display: grid;
        min-height: 112px;
        align-content: center;
        justify-items: center;
        gap: .25rem;
        font-size: .92rem;
        font-weight: 850;
    }

    .rps-choice-label {
        display: block;
        margin-bottom: .1rem;
        color: var(--muted);
        font-size: .58rem;
        text-transform: uppercase;
    }

    .rps-reveal-icon {
        display: grid;
        width: 2.6rem;
        height: 2.6rem;
        place-items: center;
        color: #5c36a5;
        transform: scale(.86);
        transition: transform .22s ease;
    }

    .rps-reveal-icon svg {
        display: block;
        width: 100%;
        height: 100%;
    }

    .rps-choice-panel.is-revealed .rps-reveal-icon {
        transform: scale(1);
    }

    .rps-choice-panel.is-timeout .rps-reveal-icon {
        color: var(--muted);
    }

    .rps-choice-panel strong {
        display: block;
        font-size: .84rem;
    }

    .rps-round-result {
        min-height: 20px;
        margin: 0 0 .55rem;
        font-size: .82rem;
        font-weight: 850;
    }

    .rps-round-result[data-outcome="victory"] { color: #15803d; }
    .rps-round-result[data-outcome="defeat"] { color: #b91c1c; }
    .rps-round-result[data-outcome="tie"] { color: #b45309; }

    .rps-choices.is-shaking .rps-choice-panel {
        animation: rps-shake .28s ease-in-out infinite alternate;
    }

    .rps-choices.is-shaking .rps-choice-panel:last-child {
        animation-delay: .08s;
    }

    @keyframes rps-shake {
        from { transform: translateY(0) rotate(-1deg); }
        to { transform: translateY(-.18rem) rotate(1deg); }
    }

    .rps-card.is-won {
        animation: rps-win-flash .55s ease-out;
    }

    .rps-card.is-defeated {
        animation: rps-defeat-shake .35s ease-in-out;
    }

    @keyframes rps-win-flash {
        0% { box-shadow: 0 20px 60px rgb(23 21 27 / 10%); }
        40% { box-shadow: 0 0 0 5px rgb(34 197 94 / 32%), 0 20px 60px rgb(23 21 27 / 10%); }
        100% { box-shadow: 0 20px 60px rgb(23 21 27 / 10%); }
    }

    @keyframes rps-defeat-shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-.3rem); }
        75% { transform: translateX(.3rem); }
    }

    .rps-actions {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: .45rem;
        padding: .5rem;
    }

    .rps-option {
        position: relative;
        display: grid;
        min-height: 68px;
        align-content: center;
        justify-items: center;
        gap: .1rem;
        padding: .35rem;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--surface);
        color: var(--ink);
        font: inherit;
        font-size: .82rem;
        font-weight: 850;
        cursor: pointer;
    }

    .rps-option > span[aria-hidden="true"]:not(.rps-option-icon):not(.rps-option-key) {
        display: none;
    }

    .rps-option-icon {
        display: grid;
        width: 1.8rem;
        height: 1.8rem;
        place-items: center;
        color: #5c36a5;
    }

    .rps-option-icon svg {
        display: block;
        width: 100%;
        height: 100%;
    }

    .rps-option-key {
        position: absolute;
        top: .25rem;
        right: .35rem;
        color: var(--muted);
        font-size: .56rem;
        font-weight: 900;
    }

    .rps-option:disabled {
        cursor: wait;
        opacity: .55;
    }

    .rps-confetti {
        position: absolute;
        z-index: 3;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
    }

    .rps-confetti span {
        position: absolute;
        top: -1rem;
        left: var(--rps-x, 50%);
        width: .42rem;
        height: .68rem;
        border-radius: 2px;
        background: var(--rps-color, #5c36a5);
        opacity: 0;
        transform: rotate(var(--rps-rotate, 0deg));
        animation: rps-confetti-fall 1.05s ease-in forwards;
        animation-delay: var(--rps-delay, 0s);
    }

    @keyframes rps-confetti-fall {
        0% {
            opacity: 1;
            transform: translateY(0) rotate(var(--rps-rotate, 0deg));
        }
        100% {
            opacity: 0;
            transform: translateY(18rem) rotate(540deg);
        }
    }

    .rps-result-summary {
        margin: .25rem 0 .9rem;
        padding: .65rem;
        border: 1px solid var(--line);
        border-radius: 12px;
        background: var(--paper);
        text-align: left;
    }

    .rps-result-stats {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: .4rem;
    }

    .rps-result-summary p {
        margin: 0;
        color: var(--muted);
    }

    .rps-result-stats p {
        padding: .5rem .6rem;
        border-radius: 10px;
        background: var(--surface);
    }

    .rps-result-stats span {
        display: block;
        font-size: .62rem;
        font-weight: 800;
        text-transform: uppercase;
    }

    .rps-result-stats strong {
        display: block;
        margin-top: .15rem;
        color: var(--ink);
        font-size: 1.05rem;
    }

    .rps-result-history {
        display: grid;
        gap: .3rem;
        margin-top: .7rem;
    }

    .rps-result-history p {
        display: flex;
        justify-content: space-between;
        gap: .75rem;
        font-size: .78rem;
    }

    .rps-result-history strong {
        color: var(--ink);
    }

    .rps-result-history strong[data-outcome="victory"] { color: #15803d; }
    .rps-result-history strong[data-outcome="defeat"] { color: #b91c1c; }
    .rps-result-history strong[data-outcome="tie"] { color: #b45309; }

    @media (prefers-reduced-motion: reduce) {
        .rps-choices.is-shaking .rps-choice-panel,
        .rps-card.is-won,
        .rps-card.is-defeated,
        .rps-confetti span {
            animation: none;
        }
    }

    @media (max-width: 850px) {
        .roulette-completed-box {
            top: .75rem;
            right: 1rem;
        }

        .roulette-heading {
            align-items: start;
            flex-direction: column;
            gap: .75rem;
        }

        .roulette-layout {
            grid-template-columns: 1fr;
        }

        .roulette-panel {
            width: min(100%, 520px);
            margin-inline: auto;
            min-height: 0;
        }

        .roulette-status-card {
            width: 100%;
        }
    }

    @media (max-width: 600px) {
        .roulette-wheel {
            width: min(290px, 80vw);
            border-width: 6px;
        }

        .roulette-instructions-grid {
            grid-template-columns: 1fr;
        }

        .roulette-instructions-actions {
            flex-direction: column;
        }

        .roulette-instructions-actions .roulette-primary-button,
        .roulette-instructions-actions .roulette-secondary-button,
        .roulette-result-actions .roulette-primary-button,
        .roulette-result-actions .roulette-secondary-button {
            width: 100%;
        }

        .roulette-result-actions {
            flex-direction: column;
        }

        .rps-scoreboard {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: .45rem;
        }

        .rps-choices {
            gap: .35rem;
        }

        .rps-choice-panel {
            min-height: 100px;
        }

        .rps-reveal-icon {
            width: 2.2rem;
            height: 2.2rem;
        }

        .rps-difficulty-options button {
            padding: .3rem .55rem;
            font-size: .68rem;
        }

        .rps-score {
            padding: .4rem .3rem;
        }

        .rps-actions {
            grid-template-columns: repeat(3, 1fr);
            gap: .3rem;
            padding: .4rem;
        }

        .rps-option {
            min-height: 62px;
            padding: .3rem .2rem;
            font-size: .74rem;
        }

        .space-defender-stage {
            grid-template-columns: 1fr;
        }

        .space-defender-canvas {
            height: min(380px, 50vh);
        }

        .space-defender-controls {
            margin-top: .55rem;
            grid-template-columns: repeat(3, 44px);
            grid-template-rows: repeat(2, 44px);
        }

        .trivia-answers {
            grid-template-columns: 1fr;
        }

        .trivia-hud {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: .35rem;
        }

        .roulette-direct-games,
        .roulette-badges {
            grid-template-columns: 1fr;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .roulette-wheel,
        .roulette-label img {
            transition-duration: .01ms;
        }
    }
@endsection

@push('head')
    @vite('resources/js/roulette/index.js')
@endpush

@section('content')
    <div class="roulette-page" data-roulette-page data-trivia-api-url="{{ url('/api/questions') }}">
        <div data-game-hud hidden>
            <x-game-hud show-sound />
        </div>

        <section class="shell" data-roulette-screen="roulette" aria-labelledby="roulette-title">
            <div class="roulette-completed-box" aria-label="Desafíos completados">
                <span>Completados</span>
                <strong data-roulette-completed>0/4</strong>
                <div class="roulette-effective-time" role="timer" aria-label="Tiempo efectivo">
                    <span>Tiempo efectivo</span>
                    <strong data-roulette-effective-time>00:00</strong>
                </div>
            </div>
            <header class="roulette-heading">
                <div>
                    <p>INFEST Ultimate Challenge</p>
                    <h1 id="roulette-title">Elige tu próximo desafío</h1>
                </div>
            </header>

            <div class="roulette-layout">
                <div class="roulette-stage">
                    <div class="roulette-wheel" data-roulette aria-label="Ruleta de cuatro experiencias">
                        <span class="roulette-label"><img src="{{ asset('images/challenges/rock-paper-scissors.svg') }}" alt="Piedra, papel o tijera"></span>
                        <span class="roulette-label"><img src="{{ asset('images/challenges/space-defender.svg') }}" alt="Space Defender"></span>
                        <span class="roulette-label"><img src="{{ asset('images/challenges/trivia.svg') }}" alt="Trivia Express"></span>
                        <span class="roulette-label"><img src="{{ asset('images/challenges/maze.svg') }}" alt="Laberinto"></span>
                    </div>
                    <div class="roulette-stage-actions">
                        <button class="roulette-control" type="button" data-spin-roulette>
                            Girar ruleta
                        </button>
                        <button class="roulette-secondary-button" type="button" data-reset-progress hidden>
                            Reiniciar progreso
                        </button>
                    </div>
                </div>

                <aside class="roulette-panel" aria-label="Seleccionado y progreso">
                    <div class="roulette-selected-card" data-selected-challenge hidden>
                        <span>Desafío seleccionado</span>
                        <h2 data-selected-name>---</h2>
                        <img class="roulette-selected-image" data-selected-image src="" alt="" hidden>
                        <p data-selected-description>Prepárate para iniciar la experiencia.</p>
                        <button class="roulette-primary-button" type="button" data-start-challenge>
                            Iniciar experiencia
                        </button>
                    </div>
                    <div class="roulette-direct-selector" data-direct-selector hidden>
                        <span>Elegir directamente</span>
                        <div class="roulette-direct-games">
                            <button class="roulette-direct-game" type="button" data-direct-challenge="rock-paper-scissors">
                                Piedra, papel o tijera
                            </button>
                            <button class="roulette-direct-game" type="button" data-direct-challenge="space-defender">
                                Space Defender
                            </button>
                            <button class="roulette-direct-game" type="button" data-direct-challenge="trivia">
                                Trivia Express
                            </button>
                            <button class="roulette-direct-game" type="button" data-direct-challenge="maze">
                                Laberinto
                            </button>
                        </div>
                    </div>
                </aside>
            </div>
        </section>

        <section class="shell" data-roulette-screen="instructions" data-instructions-panel hidden>
            <div class="roulette-instructions-card">
                <div data-instructions-content>
                    <p class="roulette-instructions-kicker">Instrucciones previas</p>
                    <h1 data-instruction-name>Experiencia</h1>
                    <div class="roulette-instructions-grid">
                        <div class="roulette-instruction">
                            <span>Objetivo</span>
                            <p data-instruction-objective>Completa la condición principal antes de que termine el tiempo.</p>
                        </div>
                        <div class="roulette-instruction">
                            <span>Controles</span>
                            <p data-instruction-controls>Los controles se mostrarán cuando el minijuego esté disponible.</p>
                        </div>
                        <div class="roulette-instruction">
                            <span>Tiempo</span>
                            <p data-instruction-time>El cronómetro comenzará después de la cuenta regresiva.</p>
                        </div>
                    </div>
                    <div class="roulette-instructions-actions">
                        <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                            Volver a la ruleta
                        </button>
                        <button class="roulette-primary-button" type="button" data-begin-challenge>
                            Comenzar
                        </button>
                    </div>
                </div>
                <div data-countdown-panel hidden>
                    <div class="roulette-countdown" data-countdown aria-live="assertive" hidden></div>
                    <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                        Volver a la ruleta
                    </button>
                </div>
            </div>
        </section>

        <section class="shell" data-roulette-screen="rock-paper-scissors" data-rps-screen hidden>
            <div class="rps-card" data-rps-card>
                <p class="roulette-instructions-kicker">Piedra, papel o tijera</p>
                <h1>Primero en dos victorias</h1>
                <div class="rps-confetti" data-rps-confetti aria-hidden="true"></div>

                <div class="rps-difficulty" role="group" aria-label="Dificultad de la computadora">
                    <span class="rps-difficulty-label">Dificultad</span>
                    <div class="rps-difficulty-options">
                        <button type="button" data-rps-difficulty="easy" aria-pressed="false">Fácil</button>
                        <button type="button" data-rps-difficulty="normal" aria-pressed="true">Normal</button>
                        <button type="button" data-rps-difficulty="hard" aria-pressed="false">Difícil</button>
                    </div>
                    <p class="rps-difficulty-description" data-rps-difficulty-description>
                        Normal: la computadora evita repetir su última jugada.
                    </p>
                </div>

                <div class="rps-scoreboard" aria-label="Marcador">
                    <div class="rps-score" data-side="player">
                        <span>Jugador</span>
                        <strong data-rps-player-wins>0</strong>
                        <div class="rps-pips" data-rps-player-pips aria-hidden="true"><i></i><i></i></div>
                    </div>
                    <div class="rps-score">
                        <span>Rondas decisivas</span>
                        <strong data-rps-rounds>0/3</strong>
                    </div>
                    <div class="rps-score">
                        <span>Empates</span>
                        <strong data-rps-ties>0</strong>
                    </div>
                    <div class="rps-score" data-side="computer">
                        <span>Computadora</span>
                        <strong data-rps-computer-wins>0</strong>
                        <div class="rps-pips" data-rps-computer-pips aria-hidden="true"><i></i><i></i></div>
                    </div>
                </div>

                <div class="rps-round-clock" data-rps-round-clock>
                    <span class="rps-round-label">Ronda <strong data-rps-round-number>1</strong></span>
                    <span class="rps-round-track" aria-hidden="true">
                        <span class="rps-round-fill" data-rps-round-fill></span>
                    </span>
                    <strong class="rps-round-timer" data-rps-round-timer>5s</strong>
                </div>

                <div class="rps-choices" aria-live="polite">
                    <div class="rps-choice-panel">
                        <div>
                            <span class="rps-choice-label">Jugador</span>
                            <span class="rps-reveal-icon" data-rps-player-icon aria-hidden="true"></span>
                            <strong data-rps-player-choice>—</strong>
                        </div>
                    </div>
                    <div class="rps-versus" aria-hidden="true"><span>VS</span></div>
                    <div class="rps-choice-panel">
                        <div>
                            <span class="rps-choice-label">Computadora</span>
                            <span class="rps-reveal-icon" data-rps-computer-icon aria-hidden="true"></span>
                            <strong data-rps-computer-choice>—</strong>
                        </div>
                    </div>
                </div>

                <p class="rps-round-result" data-rps-round-result aria-live="polite">Elige tu jugada</p>

                <div class="rps-actions" aria-label="Elegir jugada">
                    <button class="rps-option" type="button" data-rps-choice="rock" aria-keyshortcuts="1 p">
                        <span class="rps-option-icon" data-rps-option-icon aria-hidden="true"></span>
                        <span class="rps-option-key" aria-hidden="true">1</span>
                        <span aria-hidden="true">✊</span>
                        Piedra
                    </button>
                    <button class="rps-option" type="button" data-rps-choice="paper" aria-keyshortcuts="2 a">
                        <span class="rps-option-icon" data-rps-option-icon aria-hidden="true"></span>
                        <span class="rps-option-key" aria-hidden="true">2</span>
                        <span aria-hidden="true">✋</span>
                        Papel
                    </button>
                    <button class="rps-option" type="button" data-rps-choice="scissors" aria-keyshortcuts="3 t">
                        <span class="rps-option-icon" data-rps-option-icon aria-hidden="true"></span>
                        <span class="rps-option-key" aria-hidden="true">3</span>
                        <span aria-hidden="true">✌️</span>
                        Tijera
                    </button>
                </div>

                <div class="roulette-instructions-actions">
                    <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                        Volver a la ruleta
                    </button>
                </div>
            </div>
        </section>

        <section class="shell" data-roulette-screen="space-defender" data-space-screen hidden>
            <div class="space-defender-card">
                <p class="roulette-instructions-kicker">INFEST Space Defender</p>
                <h1>Esquiva y recoge esferas</h1>

                <div class="space-defender-hud" aria-label="Marcador de Space Defender">
                    <div>
                        <span>Puntuación</span>
                        <strong><span data-space-score>0</span>/20</strong>
                    </div>
                    <div>
                        <span>Etapa</span>
                        <strong data-space-stage>1</strong>
                    </div>
                    <div>
                        <span>Tiempo</span>
                        <strong><span data-individual-time>30</span></strong>
                    </div>
                </div>

                <div class="space-defender-stage">
                    <canvas
                        class="space-defender-canvas"
                        data-space-canvas
                        width="760"
                        height="440"
                        aria-label="Área de juego de INFEST Space Defender"
                    ></canvas>

                    <div class="space-defender-controls" aria-label="Controles táctiles">
                        <button class="space-defender-control" type="button" data-space-control="up" aria-label="Mover arriba">▲</button>
                        <button class="space-defender-control" type="button" data-space-control="left" aria-label="Mover izquierda">◀</button>
                        <button class="space-defender-control" type="button" data-space-control="down" aria-label="Mover abajo">▼</button>
                        <button class="space-defender-control" type="button" data-space-control="right" aria-label="Mover derecha">▶</button>
                    </div>
                </div>

                <div class="roulette-instructions-actions" style="margin-top: 1rem;">
                    <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                        Volver a la ruleta
                    </button>
                </div>
            </div>
        </section>

        <section class="shell" data-roulette-screen="trivia" data-trivia-screen hidden>
            <div class="trivia-card">
                <p class="roulette-instructions-kicker">Trivia Express</p>
                <h1 data-trivia-question aria-live="polite" aria-atomic="true">Preparando preguntas...</h1>

                <div class="trivia-hud" aria-label="Estado de la trivia">
                    <div>
                        <span>Pregunta</span>
                        <strong data-trivia-progress>1/5</strong>
                    </div>
                    <div>
                        <span>Dificultad</span>
                        <strong data-trivia-difficulty>Fácil</strong>
                    </div>
                    <div>
                        <span>Categoría</span>
                        <strong data-trivia-category>—</strong>
                    </div>
                    <div>
                        <span>Tiempo</span>
                        <strong><span data-individual-time>30</span></strong>
                    </div>
                </div>

                <div class="trivia-answers" data-trivia-answers aria-label="Alternativas"></div>
                <p class="trivia-feedback" data-trivia-feedback aria-live="polite"></p>

                <div class="roulette-instructions-actions">
                    <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                        Volver a la ruleta
                    </button>
                </div>
            </div>
        </section>

        <section class="shell" data-roulette-screen="maze" data-maze-screen hidden>
            <div class="maze-card">
                <p class="roulette-instructions-kicker">INFEST Laberinto</p>
                <h1>Encuentra la salida</h1>

                <div class="maze-hud" aria-label="Estado del laberinto">
                    <div>
                        <span>Cuadrícula</span>
                        <strong>19 × 19</strong>
                    </div>
                    <div>
                        <span>Distancia</span>
                        <strong><span data-maze-distance>—</span></strong>
                    </div>
                    <div>
                        <span>Tiempo</span>
                        <strong><span data-individual-time>30</span></strong>
                    </div>
                </div>

                <div class="maze-stage">
                    <canvas
                        class="maze-canvas"
                        data-maze-canvas
                        width="600"
                        height="600"
                        tabindex="0"
                        role="application"
                        aria-label="Laberinto aleatorio de 19 por 19"
                        aria-describedby="maze-status"
                    ></canvas>

                    <div class="maze-controls" aria-label="Controles táctiles del laberinto">
                        <button class="maze-control" type="button" data-maze-control="up" aria-label="Mover arriba">▲</button>
                        <button class="maze-control" type="button" data-maze-control="left" aria-label="Mover izquierda">◀</button>
                        <button class="maze-control" type="button" data-maze-control="down" aria-label="Mover abajo">▼</button>
                        <button class="maze-control" type="button" data-maze-control="right" aria-label="Mover derecha">▶</button>
                    </div>
                </div>
                <p class="maze-sr-status" id="maze-status" data-maze-status aria-live="polite"></p>

                <div class="roulette-instructions-actions" style="margin-top: .75rem;">
                    <button class="roulette-secondary-button" type="button" data-back-to-roulette>
                        Volver a la ruleta
                    </button>
                </div>
            </div>
        </section>

        <section class="shell" data-roulette-screen="result" hidden>
            <div class="roulette-result-card" data-result-card data-result="defeat">
                <p class="roulette-instructions-kicker" data-result-eyebrow>Resultado</p>
                <h1 data-result-title>Derrota</h1>
                <p data-result-description>Puedes reintentar el desafío o volver a la ruleta.</p>
                <div class="rps-result-summary" data-rps-summary hidden>
                    <div class="rps-result-stats">
                        <p><span>Rondas decisivas</span><strong data-rps-summary-rounds>0</strong></p>
                        <p><span>Empates</span><strong data-rps-summary-ties>0</strong></p>
                        <p><span>Jugada más usada</span><strong data-rps-summary-favorite>-</strong></p>
                        <p><span>Tiempo total</span><strong data-rps-summary-time>00:00</strong></p>
                    </div>
                    <div class="rps-result-history" data-rps-result-history></div>
                </div>
                <div class="roulette-badges" data-celebration-badges hidden>
                    <div class="roulette-badge" data-infest-master-badge data-unlocked="false" hidden>
                        <strong>INFEST MASTER</strong>
                        <span>Cuatro primeras victorias</span>
                    </div>
                    <div class="roulette-badge" data-speed-master-badge data-unlocked="false" hidden>
                        <strong>INFEST Speed Master</strong>
                        <span>Meta completada en 02:00</span>
                    </div>
                </div>
                <p data-celebration-time hidden>
                    Tiempo final: <strong data-roulette-final-time>00:00</strong>
                </p>
                <div class="roulette-result-actions">
                    <button class="roulette-secondary-button" type="button" data-return-to-roulette>
                        Volver a la ruleta
                    </button>
                    <button class="roulette-primary-button" type="button" data-retry-challenge>
                        Reintentar
                    </button>
                </div>
            </div>
        </section>
    </div>

    <dialog class="roulette-confirmation" data-abandon-dialog>
        <form method="dialog" class="roulette-confirmation-inner">
            <h2>¿Abandonar el desafío?</h2>
            <p>El intento quedará registrado como abandono.</p>
            <div class="roulette-confirmation-actions">
                <button class="roulette-secondary-button" value="cancel" type="submit">Continuar jugando</button>
                <button class="roulette-primary-button" value="confirm" type="submit">Abandonar</button>
            </div>
        </form>
    </dialog>
@endsection
