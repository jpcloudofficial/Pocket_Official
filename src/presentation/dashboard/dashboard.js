(() => {
    window.PocketFeatures = window.PocketFeatures || {};
        window.PocketFeatures.renderGettingStarted = tasks => {
            if (!Array.isArray(tasks) || !tasks.length) return '';
            return `<section class="card getting-started" aria-labelledby="getting-started-title"><div class="getting-started-heading"><div><h3 id="getting-started-title">Getting started</h3><small>Your progress stays on this device.</small></div><button type="button" class="ib" aria-label="Dismiss getting started checklist" onclick="dismissGettingStarted()">${ic('x')}</button></div><ol class="getting-started-list">${tasks.map(([id, title, done, description], index) => `<li class="getting-started-item${done ? ' is-done' : ''}" aria-label="${esc(title)}${done ? ', completed' : ''}"><span class="getting-started-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span class="getting-started-copy"><b>${esc(title)}</b><small>${esc(description)}</small></span><button type="button" class="getting-started-action" aria-label="${done ? 'Review' : 'Start'} ${esc(title)}" onclick="startGettingStartedTask('${esc(id)}')">${ic('arrow-right')}</button></li>`).join('')}</ol></section>`;
        };
        V.dash = () => {
            const [a, b] = rng(), T = D.tx.filter(t => t.date >= a && t.date <= b), inc = sum(T, 'income'), exp =
                sum(T, 'expense'), tot = D.acc.filter(x => !isSav(x)).reduce((s, x) => s + bal(x), 0), cr = D.acc.filter(x => x.type === 'Credit Card')
                .reduce((s, x) => s + bal(x), 0), av = tot - cr;
            const accountCard = x => {
                const balance = bal(x);
                const accountType = x.type === 'E-Wallet' ? 'E-wallet' :
                    ['Digital Bank', 'Traditional Bank'].includes(x.type) ? 'Digital bank' : x.type;
                const accountIcon = ['Digital Bank', 'Traditional Bank'].includes(x.type) ? 'bank' : 'wallet';
                return `<button type="button" class="dashboard-account-row" onclick="go('acc')" aria-label="Open ${esc(x.name)}, balance ${esc(pesoBalance(balance))}"><span class="dashboard-account-icon">${dashboardIcon(accountIcon)}</span><span class="dashboard-account-copy"><b>${esc(x.name)}</b><small>${esc(accountType)}</small></span><b class="dashboard-account-balance${balance<0?' is-negative':''}">${pesoBalance(balance)}</b></button>`
            };
            const widgets = D.dashboardWidgets;
            const overBudgetNames = overBudgetCategoryNames(),
                overBudgetList = overBudgetNames.length < 2 ? overBudgetNames[0] :
                    `${overBudgetNames.slice(0, -1).join(', ')} and ${overBudgetNames[overBudgetNames.length - 1]}`,
                budgetAlert = overBudgetNames.length ?
                    `<section class="budgets-overview-alert" role="status"><span class="budgets-overview-alert-icon" aria-hidden="true">${ic('alert-triangle')}</span><div><b>${overBudgetNames.length} budget${overBudgetNames.length === 1 ? '' : 's'} over their limit</b><small>Keep an eye on ${esc(overBudgetList)}.</small></div></section>` :
                    '';
            const summaryWidget = widgets.summary ?
                `<div class="hero dashboard-balance-card"><div class="dashboard-balance-label"><small>Total balance</small></div><div class="hb">${peso(tot,1)}</div><small class="pocket-summary-amounts">Available ${peso(av)}${cr<0?' · Card owed '+peso(-cr):''}</small><div class="two"><div><small>${ic('arrow-down-left')} Income</small><div class="hn" style="color:var(--in)">${peso(inc, inc === 0)}</div></div><div><small>${ic('arrow-up-right')} Expenses</small><div class="hn" style="color:var(--ex)">${peso(exp, exp === 0)}</div></div></div></div>` :
                '';
            const dashboardKpis = widgets.summary ?
                `<section class="dashboard-kpi-grid" aria-label="Financial overview"><article class="dashboard-kpi-card"><small>Total balance</small><strong>${peso(tot,1)}</strong></article><article class="dashboard-kpi-card"><small>Available balance</small><strong>${peso(av)}</strong></article><article class="dashboard-kpi-card"><small>Income</small><strong>${peso(inc, inc === 0)}</strong></article><article class="dashboard-kpi-card"><small>Expenses</small><strong>${peso(exp, exp === 0)}</strong></article></section>` :
                '';
            const shortcutsWidget = widgets.shortcuts ?
                `<section class="dashboard-shortcuts dashboard-section" aria-labelledby="dashboard-shortcuts-title"><div class="dashboard-section-heading"><h3 class="sec" id="dashboard-shortcuts-title">Quick actions</h3></div><div class="quick-actions-grid"><button class="quick-action" onclick="go('bud')"><span class="quick-action-icon quick-action-budget" aria-hidden="true">${dashboardIcon('chart')}</span><span>Budgets</span></button><button class="quick-action" onclick="go('cash')"><span class="quick-action-icon quick-action-cashback" aria-hidden="true">${dashboardIcon('gift')}</span><span>Cashback</span></button><button class="quick-action" onclick="go('rec')"><span class="quick-action-icon quick-action-recurring" aria-hidden="true">${dashboardIcon('repeat')}</span><span>Recurring</span></button><button class="quick-action" onclick="go('goal')"><span class="quick-action-icon quick-action-savings" aria-hidden="true">${dashboardIcon('goal')}</span><span>Goals</span></button><button class="quick-action" onclick="go('shop')"><span class="quick-action-icon quick-action-shopping" aria-hidden="true">${dashboardIcon('cart')}</span><span>Lists</span></button></div></section>` :
                '';
            const actionsWidget = widgets.actions ?
                `<div class="row end" style="margin-top:18px"><button class="b2" onclick="quickAdd('expense')">${ic('plus')} Expense</button><button class="b2" onclick="quickAdd('income')">${ic('plus')} Income</button><button class="b2" onclick="quickAdd('transfer')">${ic('arrow-left-right')} Transfer</button></div>` :
                '';
            const accountsWidget = widgets.accounts ?
                `<section class="dashboard-section dashboard-accounts"><div class="dashboard-section-heading"><h3 class="sec">My accounts</h3><button type="button" class="dashboard-section-link" onclick="go('acc')">See all <span>${ic('arrow-right')}</span></button></div>${D.acc.length?`<div class="dashboard-account-card">${D.acc.slice(0,4).map(accountCard).join('')}</div>`:'<div class="empty dashboard-empty">Add an account to see your balances here.</div>'}</section>` :
                '';
            const transactionsWidget = widgets.transactions ?
                `<section class="dashboard-section dashboard-transactions"><div class="dashboard-section-heading"><h3 class="sec">Recent transactions</h3><button type="button" class="dashboard-section-link" onclick="go('tx')">See all <span>${ic('arrow-right')}</span></button></div>${D.tx.length?`<div class="dashboard-recent-card">${sorted().slice(0,3).map(t=>row(t,false,true)).join('')}</div>`:'<div class="empty dashboard-empty">No transactions yet. Start by adding one.</div>'}</section>` :
                '';
            const dashboardMainGrid = accountsWidget || transactionsWidget ?
                `<div class="dashboard-main-grid${accountsWidget && transactionsWidget ? '' : ' dashboard-main-grid--single'}">${accountsWidget}${transactionsWidget}</div>` :
                '';
            const dashboardReportCards = window.PocketReports.dashboardCharts(widgets),
                dashboardReportWidget = dashboardReportCards ?
                    `<div class="g g2 dashboard-report-grid">${dashboardReportCards}</div>` :
                    '';
            const emptyDashboard = DASHBOARD_WIDGETS.some(([id]) => widgets[id]) ? '' :
                '<div class="empty card">No Dashboard content is visible. Go to Settings and select Customize Dashboard to add a report.</div>';
            const hour = new Date().getHours(),
                greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening',
                dashboardTitle = D.name ? `${greeting}, ${D.name}` : greeting;
            const desktopAddButton = `<button type="button" class="dashboard-add-button dashboard-add-button--header" onclick="primaryAdd()">${ic('plus')}<span>Add transaction</span></button>`;
            const mobileAddButton = `<button type="button" class="dashboard-add-button dashboard-add-button--mobile" onclick="primaryAdd()">${ic('plus')}<span>Add transaction</span></button>`;
            return `<div class="dashboard-overview-header">${window.PocketPageHeader({ eyebrow: 'LET’S MAKE A FRESH START', title: dashboardTitle })}${desktopAddButton}</div>${budgetAlert}${summaryWidget}${dashboardKpis}${gettingStartedChecklist()}${shortcutsWidget}${mobileAddButton}${actionsWidget}${dashboardMainGrid}${dashboardReportWidget}${emptyDashboard}`
        };

    function dashboardWidgetOption([id, label], widgets) {
        return `<label class="dashboard-widget-option"><input type="checkbox" data-dashboard-widget="${id}"${widgets[id] === true ? ' checked' : ''}><span>${label}</span></label>`
    }

    function openDashboardSettings() {
        const widgets = window.pocketApp.getData().dashboardWidgets,
            groups = [['reports', 'Reports and trends']];
        const options = groups.map(([id, title]) =>
            `<section class="dashboard-widget-group" aria-labelledby="dashboard-widget-group-${id}"><h4 id="dashboard-widget-group-${id}">${title}</h4>${DASHBOARD_WIDGETS.filter(([, , , group]) => group === id).map(option => dashboardWidgetOption(option, widgets)).join('')}</section>`
        ).join('');
        ov(`<div class="dashboard-widget-dialog-heading"><h3>Customize Dashboard</h3><p>Choose Reports to show on your Dashboard.</p></div><div class="dashboard-widget-list">${options}</div><div class="row end dashboard-widget-actions"><button type="button" class="b2" onclick="cl()">Cancel</button><button type="button" class="b1" onclick="PocketFeatures.dash.saveSettings()">Save</button></div>`);
        document.querySelector('#ovc').classList.add('dashboard-widget-dialog')
    }

    function saveDashboardSettings() {
        const data = window.pocketApp.getData();
        const widgets = { ...data.dashboardWidgets };
        document.querySelectorAll('#ovc [data-dashboard-widget]').forEach(input => {
            widgets[input.dataset.dashboardWidget] = input.checked
        });
        delete widgets.accountBalanceHistory;
        delete widgets.monthlySavings;
        data.dashboardWidgets = widgets;
        cl();
        save();
        render()
    }

    V.dash.openSettings = openDashboardSettings;
    V.dash.saveSettings = saveDashboardSettings;
    V.dash.afterRender = root => window.PocketReportCharts.render(root);
    window.PocketFeatures['dash'] = V.dash;
})();
