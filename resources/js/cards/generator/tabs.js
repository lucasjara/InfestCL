const MOBILE_QUERY = '(max-width: 800px)';

function isMobileViewport() {
    return window.matchMedia?.(MOBILE_QUERY).matches ?? false;
}

export function initGeneratorTabs() {
    const page = document.querySelector('.card-generator-page');
    const grid = page?.querySelector('.generator-grid');
    const tablist = page?.querySelector('.generator-tabs');

    if (!page || !grid || !tablist) {
        return null;
    }

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) {
        return null;
    }

    const panels = {
        datos: document.getElementById('panel-datos'),
        carta: document.getElementById('panel-carta'),
    };

    function activate(name, { focus = false, scroll = false } = {}) {
        const targetTab = tabs.find((tab) => tab.dataset.tabTarget === name);
        if (!targetTab) return;

        grid.dataset.activeTab = name;

        tabs.forEach((tab) => {
            const selected = tab === targetTab;
            tab.setAttribute('aria-selected', selected ? 'true' : 'false');
            tab.setAttribute('tabindex', selected ? '0' : '-1');
        });

        if (focus) {
            targetTab.focus();
        }

        if (scroll && panels[name]) {
            panels[name].scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            activate(tab.dataset.tabTarget);
        });

        tab.addEventListener('keydown', (event) => {
            let nextIndex = null;

            if (event.key === 'ArrowRight') {
                nextIndex = (index + 1) % tabs.length;
            } else if (event.key === 'ArrowLeft') {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (event.key === 'Home') {
                nextIndex = 0;
            } else if (event.key === 'End') {
                nextIndex = tabs.length - 1;
            }

            if (nextIndex === null) return;

            event.preventDefault();
            activate(tabs[nextIndex].dataset.tabTarget, { focus: true });
        });
    });

    document.addEventListener('infest:card-generated', () => {
        if (!isMobileViewport()) return;

        activate('carta');
        requestAnimationFrame(() => {
            panels.carta?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    activate(grid.dataset.activeTab || 'datos');

    return {
        activate,
    };
}

export default initGeneratorTabs;
