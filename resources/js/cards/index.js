/**
 * Entrada Vite del módulo de cartas.
 * Expone window.InfestCardReveal / window.InfestCardTilt para el Blade
 * e inicializa el generador de cartas.
 */

import '../../css/cards/card-reveal.css';
import '../../css/cards/card-tilt.css';
import '../../css/cards/generator.css';
import { CardReveal } from './CardReveal.js';
import { attachCardTilt } from './CardTilt.js';
import { initCardGenerator } from './generator/generator.js';

window.InfestCardReveal = CardReveal;
window.InfestCardTilt = { attach: attachCardTilt };

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCardGenerator);
} else {
    initCardGenerator();
}

export default CardReveal;
