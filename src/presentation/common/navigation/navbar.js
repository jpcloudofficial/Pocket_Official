(() => {
    const nav = document.querySelector('#pocket-navbar');
    const buttons = Array.from(document.querySelectorAll('#pocket-navbar button[data-view]'));
    const iconNames = {
        dash: 'house',
        tx: 'activity',
        acc: 'wallet',
        rep: 'chart-no-axes-column-increasing',
        set: 'settings',
        bud: 'gauge',
        goal: 'target',
        rec: 'repeat',
        shop: 'shopping-bag',
        cat: 'tag',
        cash: 'coins',
        prof: 'user'
    };
    const labels = {
        dash: 'Overview',
        tx: 'Transactions',
        acc: 'Accounts',
        rep: 'Reports',
        set: 'Settings',
        bud: 'Budgets',
        goal: 'Savings goals',
        rec: 'Recurring transactions',
        shop: 'Shopping lists',
        cat: 'Categories',
        cash: 'Cashback',
        prof: 'Profile'
    };
    if (!window.PocketIcons) throw new Error('Pocket icon renderer is not available.');
    buttons.forEach(button => {
        const view = button.dataset.view;
        button.innerHTML = `${window.PocketIcons.render(iconNames[view], { size: 24 })}<span class="nav-label" aria-hidden="true">${labels[view]}</span>`;
    });
    const setActivePage = view => {
        const activeIndex = buttons.findIndex(button => button.dataset.view === view);
        buttons.forEach((button, index) => {
            if (index === activeIndex) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        });
        if (activeIndex >= 0 && activeIndex < 5) {
            nav.style.setProperty('--active-index', activeIndex);
            nav.dataset.active = 'true';
        } else {
            nav.removeAttribute('data-active');
        }
    };

    nav.addEventListener('click', event => {
        const button = event.target.closest('button[data-view]');
        if (button) window.parent.postMessage({ type: 'pocket-navbar-navigate', view: button.dataset.view }, '*');
    });
    window.addEventListener('message', event => {
        if (event.source !== window.parent || event.data?.type !== 'pocket-navbar-state') return;
        if (event.data.theme === 'dark' || event.data.theme === 'light') {
            document.documentElement.dataset.theme = event.data.theme;
        }
        if (event.data.layout === 'sidebar' || event.data.layout === 'mobile') {
            document.documentElement.dataset.layout = event.data.layout;
        }
        setActivePage(event.data.view);
    });
    window.parent.postMessage({ type: 'pocket-navbar-ready' }, '*');
})();
