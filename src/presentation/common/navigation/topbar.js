(() => {
    const breadcrumb = document.querySelector('[data-pocket-breadcrumb]');
    if (!breadcrumb) throw new Error('The desktop breadcrumb element is not available.');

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

    window.addEventListener('pocket:viewchange', event => {
        const label = labels[event.detail?.view];
        if (label) breadcrumb.textContent = label;
    });
})();
