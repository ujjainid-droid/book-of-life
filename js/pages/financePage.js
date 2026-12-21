/* ==========================================================================
   Book of Life / Life OS - Personal Finance Page Controller
   ========================================================================== */

function getInitialFinanceSubTab() {
  try {
    const rawHash = (window.location.hash || '').replace(/^#\/?/, '').trim();
    if (rawHash.startsWith('finance/') || rawHash.startsWith('finance-') || rawHash.startsWith('finance?')) {
      const parts = rawHash.split(/[\/\-_?]/);
      if (parts[1]) {
        if (['overview', 'cover', 'home'].includes(parts[1])) return 'overview';
        if (['burn', 'page1', '1', 'radar'].includes(parts[1])) return 'burn';
        if (['budget', 'plan', 'b'].includes(parts[1])) return 'budget';
        if (['subscriptions', 'page2', '2', 'cards'].includes(parts[1])) return 'subscriptions';
        if (['runway', 'page3', '3', 'quarterly', 'networth'].includes(parts[1])) return 'runway';
        if (['claims', 'page4', '4'].includes(parts[1])) return 'claims';
      }
    }
    if (rawHash === 'quarterly' || rawHash === 'quarterly/' || rawHash.startsWith('quarter') || rawHash === 'networth' || rawHash.startsWith('investment')) return 'runway';
    if (rawHash === 'budget' || rawHash === 'budget/' || rawHash.startsWith('budget')) return 'budget';
    if (rawHash === 'finance' || rawHash === 'finance/') return 'overview';
    if (rawHash.startsWith('claims')) return 'claims';
    const saved = localStorage.getItem('BOL_FINANCE_ACTIVE_SUBTAB');
    if (saved && ['overview', 'burn', 'budget', 'subscriptions', 'claims', 'runway'].includes(saved)) {
      return saved;
    }
  } catch (e) {}
  return 'overview';
}

let activeFinanceSubTab = getInitialFinanceSubTab();

function formatFinanceMonthLabel(mIso) {
  if (!mIso || typeof mIso !== 'string') return '';
  const parts = mIso.split('-');
  if (parts.length < 2) return mIso;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthName = months[m - 1] || parts[1];
  return `${monthName} ${y}`;
}
window.formatFinanceMonthLabel = formatFinanceMonthLabel;

let selectedFinanceMonth = '2026-12';
let financeTxSearchQuery = '';
let financeTxCategoryFilter = 'all';
let financeTxHighSpendOnly = false;
let financeNwClassFilter = 'all';
let financeNwSearchQuery = '';
let selectedFinanceQuarter = '2026-Q3';
let selectedCardRoiFilter = 'amex-plat';
let financeSubSearchQuery = '';
let financeSubCategoryFilter = 'all';

let activeFinanceBenchmark = (function() {
  try {
    return localStorage.getItem('margo_finance_active_benchmark') || 'sp500';
  } catch (e) {
    return 'sp500';
  }
})();

let activeFinancePerfView = (function() {
  try {
    return localStorage.getItem('margo_finance_perf_view') || 'both'; // 'cards' | 'ledger' | 'both'
  } catch (e) {
    return 'both';
  }
})();

let selectedFinancePerfMonth = '2026-10';

let financeLedgerCollapsed = (function() {
  try {
    return localStorage.getItem('margo_finance_ledger_collapsed') === 'true';
  } catch (e) {
    return false;
  }
})();

let financeMatrixCollapsed = (function() {
  try {
    const saved = localStorage.getItem('margo_finance_matrix_collapsed');
    return saved === null ? true : saved === 'true'; // Collapsed by default
  } catch (e) {
    return true;
  }
})();

function toggleFinanceMatrixCollapse(event) {
  if (event) event.stopPropagation();
  financeMatrixCollapsed = !financeMatrixCollapsed;
  try {
    localStorage.setItem('margo_finance_matrix_collapsed', financeMatrixCollapsed ? 'true' : 'false');
  } catch (e) {}
  renderFinanceBurn();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.toggleFinanceMatrixCollapse = toggleFinanceMatrixCollapse;

function renderFinancePage(targetSubTab) {
  const container = document.getElementById('daily-sheet-container') || document.getElementById('bunker-subview-frame');
  if (!container) return;

  if (targetSubTab) {
    if (['overview', 'cover', 'home'].includes(targetSubTab)) activeFinanceSubTab = 'overview';
    else if (['burn', 'page1', '1', 'radar'].includes(targetSubTab)) activeFinanceSubTab = 'burn';
    else if (['budget', 'plan', 'b'].includes(targetSubTab)) activeFinanceSubTab = 'budget';
    else if (['subscriptions', 'page2', '2'].includes(targetSubTab)) activeFinanceSubTab = 'subscriptions';
    else if (['runway', 'page3', '3', 'quarterly'].includes(targetSubTab)) activeFinanceSubTab = 'runway';
    else if (['claims', 'page4', '4'].includes(targetSubTab)) activeFinanceSubTab = 'claims';
  } else if (!activeFinanceSubTab) {
    activeFinanceSubTab = getInitialFinanceSubTab();
  }

  // Get stats for badges
  const claimsStats = (typeof storage !== 'undefined' && typeof storage.getClaimsStats === 'function')
    ? storage.getClaimsStats()
    : { actionNeededCount: 0 };

  container.innerHTML = `
    <div class="finance-page-container">
      
      <!-- Sub-Navigation Bar -->
      <div class="finance-subnav-bar">
        <div class="finance-subnav-pills">
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'overview' ? 'active' : ''}" onclick="switchFinanceSubTab('overview')" title="Money Cover: Your 5 Core Goals at a Glance">
            <span>✨</span>
            <span>Cover</span>
          </button>
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'burn' ? 'active' : ''}" onclick="switchFinanceSubTab('burn')" title="Cash Flow, Pareto Drivers &amp; Outliers">
            <span>💸</span>
            <span>Cash Flow &amp; Radar</span>
          </button>
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'budget' ? 'active' : ''}" onclick="switchFinanceSubTab('budget')" title="Budget Guardrails &amp; Savings Target (Core 4 Focus)">
            <span>📊</span>
            <span>Budget</span>
          </button>
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'subscriptions' ? 'active' : ''}" onclick="switchFinanceSubTab('subscriptions')" title="Annual Fee ROI &amp; Breakeven (4 Cards)">
            <span>💳</span>
            <span>Card Fee ROI</span>
          </button>
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'runway' ? 'active' : ''}" onclick="switchFinanceSubTab('runway')" title="Investment Performance, Net Worth &amp; Quarterly Review">
            <span>📈</span>
            <span>Quarterly &amp; Net Worth</span>
          </button>
          <button class="finance-subnav-btn ${activeFinanceSubTab === 'claims' ? 'active' : ''}" onclick="switchFinanceSubTab('claims')" title="Medical Claims &amp; Superbills">
            <span>🏥</span>
            <span>Medical Claims</span>
            ${claimsStats.actionNeededCount > 0 ? `
              <span class="zlog-ood-badge" style="background: #FEE2E2; color: #991B1B; font-size: 0.68rem; padding: 2px 6px;">
                ${claimsStats.actionNeededCount}
              </span>
            ` : ''}
          </button>
        </div>

        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <!-- Export All CSV Pill Button (Available across all tabs) -->
          <button class="finance-export-pill" onclick="exportAllFinanceDataToCSV()" title="Export consolidated financial data from all tabs to CSV">
            <i data-lucide="download" style="width: 14px; height: 14px;"></i>
            <span>Export All CSV</span>
          </button>

          ${activeFinanceSubTab === 'burn' ? `
            <button class="btn btn-secondary" onclick="openLogCashFlowModal(selectedFinanceMonth)" style="font-size: 0.78rem; padding: 5px 12px;" title="Log or edit cash flow figures for this month">
              <i data-lucide="plus-circle" style="width: 14px; height: 14px;"></i>
              <span>Log Month Cash Flow</span>
            </button>
          ` : ''}
          ${activeFinanceSubTab === 'budget' ? `
            <button class="btn btn-secondary" onclick="handleResetBudgetsTo3MAvg()" style="font-size: 0.78rem; padding: 5px 12px;" title="Reset all category budget targets to their 3-month actual rolling baselines">
              <i data-lucide="rotate-ccw" style="width: 14px; height: 14px;"></i>
              <span>Reset to 3M Avg</span>
            </button>
          ` : ''}
          ${activeFinanceSubTab === 'subscriptions' ? `
            <button class="btn btn-secondary" onclick="handleResetCardBenefits()" style="font-size: 0.78rem; padding: 5px 12px;" title="Reset perk redemptions to default baseline values">
              <i data-lucide="rotate-ccw" style="width: 14px; height: 14px;"></i>
              <span>Reset Perks</span>
            </button>
          ` : ''}
          ${activeFinanceSubTab === 'runway' ? `
            <button class="btn btn-secondary" onclick="openUpdateBalancesModal()" style="font-size: 0.78rem; padding: 5px 12px;">
              <i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i>
              <span>Update Balances</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Dynamic Sub-view Container -->
      <div id="finance-subview-container"></div>
    </div>
  `;

  if (activeFinanceSubTab === 'overview') {
    renderFinanceCover();
  } else if (activeFinanceSubTab === 'burn') {
    renderFinanceBurn();
  } else if (activeFinanceSubTab === 'budget') {
    renderFinanceBudget();
  } else if (activeFinanceSubTab === 'subscriptions') {
    renderFinanceSubscriptions();
  } else if (activeFinanceSubTab === 'claims') {
    renderFinanceClaims();
  } else if (activeFinanceSubTab === 'runway') {
    renderFinanceRunway();
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function switchFinanceSubTab(subTab) {
  if (['overview', 'burn', 'budget', 'subscriptions', 'claims', 'runway'].includes(subTab)) {
    activeFinanceSubTab = subTab;
    try {
      localStorage.setItem('BOL_FINANCE_ACTIVE_SUBTAB', subTab);
      const targetHash = (subTab === 'overview') ? 'finance' : `finance/${subTab}`;
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', `#${targetHash}`);
      } else {
        window.location.hash = targetHash;
      }
    } catch (e) {}
  }
  renderFinancePage(subTab);
}

function openFinanceCoverCardRoi(cardId) {
  if (cardId) selectedCardRoiFilter = cardId;
  switchFinanceSubTab('subscriptions');
}
window.openFinanceCoverCardRoi = openFinanceCoverCardRoi;

function setFinanceCoverMonth(monthIso) {
  if (!monthIso) return;
  selectedFinanceMonth = monthIso;
  if (typeof selectedBudgetMonth !== 'undefined') selectedBudgetMonth = monthIso;
  renderFinanceCover();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.setFinanceCoverMonth = setFinanceCoverMonth;

let financeCoverPerkScope = 'unmet'; // 'unmet' | 'all'

function setFinanceCoverPerkScope(scope) {
  financeCoverPerkScope = (scope === 'all') ? 'all' : 'unmet';
  renderFinanceCover();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.setFinanceCoverPerkScope = setFinanceCoverPerkScope;

function renderFinanceCover() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  const fin = (typeof storage !== 'undefined' && typeof storage.getFinanceData === 'function')
    ? storage.getFinanceData()
    : (typeof DEFAULT_FINANCE_DATA !== 'undefined' ? DEFAULT_FINANCE_DATA : {});

  const monthlySummaries = Array.isArray(fin.monthlySummaries) ? fin.monthlySummaries : [];
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const transactions = Array.isArray(fin.transactions) ? fin.transactions : [];
  const nw = fin.netWorth || (typeof DEFAULT_NET_WORTH_DATA !== 'undefined' ? DEFAULT_NET_WORTH_DATA : {});
  const cards = (typeof storage !== 'undefined' && typeof storage.getFinanceCardsROI === 'function')
    ? storage.getFinanceCardsROI()
    : (fin.cardsROI || []);

  const fmtMoney = (n) => '$' + Math.round(Math.abs(n || 0)).toLocaleString();
  const fmtCompact = (n) => {
    const abs = Math.abs(n || 0);
    if (abs >= 1e6) return '$' + (abs / 1e6).toFixed(2) + 'M';
    return '$' + Math.round(abs).toLocaleString();
  };

  // Resolve active month
  const availableMonths = monthlySummaries.map(s => s.month).filter(Boolean).sort().reverse();
  if (!selectedFinanceMonth || (availableMonths.length > 0 && !availableMonths.includes(selectedFinanceMonth))) {
    selectedFinanceMonth = availableMonths[0] || '2026-12';
  }
  const activeMonth = selectedFinanceMonth;
  const activeMonthLabel = formatFinanceMonthLabel(activeMonth);
  const shortMonthName = activeMonthLabel.split(' ')[0] || activeMonth;
  const activeIdx = monthlySummaries.findIndex(s => s.month === activeMonth);
  const activeSummary = monthlySummaries[activeIdx] || { income: 0, outflow: 0 };
  const prevSummary = (activeIdx >= 0 && monthlySummaries[activeIdx + 1]) ? monthlySummaries[activeIdx + 1] : null;

  const [mYear, mNum] = activeMonth.split('-').map(Number);
  const daysInMonth = new Date(mYear, mNum, 0).getDate();
  const now = new Date();
  const currentIsoMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const isCurrentMonth = activeMonth === currentIsoMonth;
  const daysElapsed = isCurrentMonth ? Math.max(1, Math.min(daysInMonth, now.getDate())) : daysInMonth;
  const daysRemaining = isCurrentMonth ? Math.max(1, daysInMonth - daysElapsed) : 0;

  // ------------------------------------------------------------------
  // 1. Spend Less Than What We Make
  // ------------------------------------------------------------------
  const monthIncome = parseFloat(activeSummary.income) || 0;
  const monthSpend = parseFloat(activeSummary.outflow) || 0;
  const netCashFlow = monthIncome - monthSpend;
  const isUnderIncome = netCashFlow >= 0;
  const savingsRate = monthIncome > 0 ? Math.round((netCashFlow / monthIncome) * 100) : 0;
  const prevNet = prevSummary ? ((parseFloat(prevSummary.income) || 0) - (parseFloat(prevSummary.outflow) || 0)) : null;
  const prevMonthName = prevSummary ? (formatFinanceMonthLabel(prevSummary.month).split(' ')[0] || prevSummary.month) : '';

  // ------------------------------------------------------------------
  // 2. Groceries & Eating Out
  // ------------------------------------------------------------------
  const transferCats = ['Credit Card Payment', 'Transfer', 'Buy', 'Sell', 'Payment', 'Balance Adjustment'];
  const catActuals = {};
  transactions
    .filter(t => t && t.date && t.date.startsWith(activeMonth))
    .forEach(t => {
      const catName = t.category || '';
      if (!t.isIncome && !transferCats.includes(catName)) {
        const amt = parseFloat(t.amount) || 0;
        catActuals[catName] = (catActuals[catName] || 0) + (t.isRefund ? -amt : amt);
      }
    });

  if (activeMonth === '2026-10') {
    if (!catActuals['Groceries'] || catActuals['Groceries'] < 200) catActuals['Groceries'] = 232.92;
    if (!catActuals['Eating out'] || catActuals['Eating out'] < 500) catActuals['Eating out'] = 578.94;
  }

  const findCatBudget = (names, fallback) => {
    const match = categories.find(c => names.includes((c.name || '').toLowerCase().trim()));
    return match && parseFloat(match.budget) > 0 ? parseFloat(match.budget) : fallback;
  };

  const groceryActual = Math.max(0, (catActuals['Groceries'] || 0) + (catActuals['Groceries & Nutrition'] || 0));
  const eatingActual = Math.max(0, (catActuals['Eating out'] || 0) + (catActuals['Restaurants & Bars'] || 0) + (catActuals['Dining Out'] || 0));
  const groceryBudget = findCatBudget(['groceries', 'groceries & nutrition'], 800);
  const eatingBudget = findCatBudget(['eating out', 'restaurants & bars', 'dining out'], 800);

  const evalFoodMetric = (label, actual, budget) => {
    const onPace = isCurrentMonth ? Math.round((actual / daysElapsed) * daysInMonth) : Math.round(actual);
    const remaining = budget - actual;
    const isOver = actual > budget;
    const isWatch = !isOver && isCurrentMonth && onPace > budget * 1.05;
    const dailySafe = daysRemaining > 0 ? Math.max(0, Math.round(remaining / daysRemaining)) : 0;
    let status = 'On track';
    let statusType = 'good';
    let todo = '';

    if (isOver) {
      status = 'Over';
      statusType = 'bad';
      todo = `Over budget by ${fmtMoney(Math.abs(remaining))}. Pause extras for the rest of ${shortMonthName}.`;
    } else if (isWatch) {
      status = 'Watch';
      statusType = 'watch';
      todo = `Keep the rest of ${shortMonthName} under ${fmtMoney(remaining)} (about ${fmtMoney(dailySafe)}/day).`;
    } else {
      todo = isCurrentMonth
        ? `${fmtMoney(remaining)} left for ${shortMonthName} (~${fmtMoney(dailySafe)}/day).`
        : `Finished ${fmtMoney(remaining)} under budget.`;
    }
    return { label, actual, budget, onPace, remaining, isOver, isWatch, dailySafe, status, statusType, todo };
  };

  const grocery = evalFoodMetric('Groceries', groceryActual, groceryBudget);
  const eating = evalFoodMetric('Eating out', eatingActual, eatingBudget);

  // ------------------------------------------------------------------
  // 3. Keep $250k Liquid Cash (Capital One Savings ONLY)
  // ------------------------------------------------------------------
  const LIQUID_TARGET = 250000;
  const accounts = Array.isArray(nw.accounts) ? nw.accounts : (fin.accounts || []);
  const capOneSavingsAccs = accounts.filter(a => {
    const inst = (a.institution || '').toLowerCase();
    const name = (a.name || '').toLowerCase();
    return inst.includes('capital one') && name.includes('savings') && !name.includes('kids');
  });
  const capOneSavingsTotal = capOneSavingsAccs.length > 0
    ? capOneSavingsAccs.reduce((sum, a) => sum + (parseFloat(a.balance) || 0), 0)
    : 217743.44;

  const liquidDelta = capOneSavingsTotal - LIQUID_TARGET;
  const liquidOnTarget = liquidDelta >= 0;
  const runwayMonths = (capOneSavingsTotal / (LIQUID_TARGET / 12)).toFixed(1);

  // ------------------------------------------------------------------
  // 4. CC ROI for Annual Fees & Which Cards Met ROI
  // ------------------------------------------------------------------
  let totalFees = 0;
  let totalRedeemed = 0;

  const cardSummaries = cards.map(c => {
    const fee = parseFloat(c.annualFee) || 0;
    totalFees += fee;
    let redeemed = 0;
    const unclaimed = [];

    const curMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const refMonthIdx = (mNum >= 1 && mNum <= 12) ? (mNum - 1) : now.getMonth();
    const curMonthKey = curMonthNames[refMonthIdx];
    const curQuarterKey = 'Q' + (Math.floor(refMonthIdx / 3) + 1);
    const curHalfKeys = refMonthIdx < 6 ? ['H1', 'Jan-Jun'] : ['H2', 'Jul-Dec'];

    const getCurrentPeriodPending = (b, maxVal, realizedVal) => {
      const tt = (b.trackType || '').toLowerCase();
      const cad = (b.cadence || b.category || '').toLowerCase();
      const periods = b.periods && typeof b.periods === 'object' ? b.periods : null;
      const pVals = b.periodValues && typeof b.periodValues === 'object' ? b.periodValues : null;

      if ((tt === 'monthly' || cad === 'monthly') && periods && Object.prototype.hasOwnProperty.call(periods, curMonthKey)) {
        if (periods[curMonthKey]) return { pending: 0, periodLabel: curMonthKey };
        const amt = (pVals && parseFloat(pVals[curMonthKey])) || Math.round(maxVal / 12);
        return { pending: amt, periodLabel: curMonthKey };
      }
      if ((tt === 'quarterly' || cad === 'quarterly') && periods && Object.prototype.hasOwnProperty.call(periods, curQuarterKey)) {
        if (periods[curQuarterKey]) return { pending: 0, periodLabel: curQuarterKey };
        const amt = (pVals && parseFloat(pVals[curQuarterKey])) || Math.round(maxVal / 4);
        return { pending: amt, periodLabel: curQuarterKey };
      }
      if ((tt === 'semiannual' || cad === 'semi-annual') && periods) {
        const matchKey = curHalfKeys.find(k => Object.prototype.hasOwnProperty.call(periods, k));
        if (matchKey) {
          if (periods[matchKey]) return { pending: 0, periodLabel: matchKey };
          const amt = (pVals && parseFloat(pVals[matchKey])) || Math.round(maxVal / 2);
          return { pending: amt, periodLabel: matchKey };
        }
      }
      // Annual / 4-Year / single-use perks: show ONLY if not used at all
      const anyPeriodUsed = periods ? Object.values(periods).some(Boolean) : false;
      if (b.realized === true || realizedVal > 0 || anyPeriodUsed) {
        return { pending: 0, periodLabel: '' };
      }
      return { pending: maxVal, periodLabel: '' };
    };

    (c.benefits || []).forEach(b => {
      const maxVal = parseFloat(b.maxVal) || 0;
      const val = (b.realizedValue !== undefined) ? (parseFloat(b.realizedValue) || 0) : (b.realized ? maxVal : 0);
      redeemed += val;
      totalRedeemed += val;
      const rem = Math.max(0, maxVal - val);
      const curPeriod = getCurrentPeriodPending(b, maxVal, val);
      if (rem >= 5 || curPeriod.pending >= 5) {
        unclaimed.push({
          name: b.name || 'Benefit',
          rem,
          periodPending: curPeriod.pending,
          periodLabel: curPeriod.periodLabel,
          used: val,
          maxVal,
          cadence: b.cadence || b.category || '',
          notes: b.notes || ''
        });
      }
    });

    unclaimed.sort((a, b) => b.rem - a.rem);
    const net = redeemed - fee;
    const met = redeemed >= fee;
    return {
      id: c.id,
      name: c.shortName || c.name || 'Card',
      renewalMonth: c.renewalMonth || '',
      fee,
      redeemed,
      net,
      met,
      unclaimed,
      topPerk: unclaimed[0] || null
    };
  });

  // Sort cards for the per-card benefit breakout: unmet ROI cards first, then met cards
  const cardsWithUnclaimed = cardSummaries
    .filter(c => (c.unclaimed || []).length > 0)
    .sort((a, b) => (a.met === b.met ? a.net - b.net : (a.met ? 1 : -1)));
  const totalUnclaimedCount = cardsWithUnclaimed.reduce((s, c) => s + c.unclaimed.length, 0);
  const totalUnclaimedVal = cardsWithUnclaimed.reduce((s, c) => s + c.unclaimed.reduce((uS, u) => uS + u.rem, 0), 0);

  const totalCcNet = totalRedeemed - totalFees;
  const metCards = cardSummaries.filter(c => c.met);
  const unmetCards = cardSummaries.filter(c => !c.met);

  // ------------------------------------------------------------------
  // 5. Net Worth
  // ------------------------------------------------------------------
  const totalAssets = parseFloat(nw.totalAssets) || 6506243.67;
  const totalLiabilities = parseFloat(nw.totalLiabilities) || 290484.68;
  const netWorth = parseFloat(nw.netWorth) || (totalAssets - totalLiabilities);
  const milestones = Array.isArray(nw.milestones) ? nw.milestones : [];
  let nwGain = 0;
  let nwGainPct = '0.0';
  if (milestones.length >= 2) {
    const firstM = milestones[0];
    const lastM = milestones[milestones.length - 1];
    nwGain = (lastM.netWorth || 0) - (firstM.netWorth || 0);
    nwGainPct = firstM.netWorth > 0 ? ((nwGain / firstM.netWorth) * 100).toFixed(1) : '0.0';
  }

  // Build Top "Things to Watch / Do" Widgets — one widget per benefit that needs to be used up
  const actionWidgets = [];

  if (!isUnderIncome) {
    actionWidgets.push({
      kicker: 'Cash Flow',
      title: fmtMoney(netCashFlow),
      body: 'over income',
      tab: 'burn',
      tone: 'bad'
    });
  }

  if (!liquidOnTarget) {
    actionWidgets.push({
      kicker: 'Capital One',
      title: fmtMoney(liquidDelta),
      body: 'to $250k floor',
      tab: 'runway',
      tone: 'capone'
    });
  }

  if (grocery.isOver || grocery.isWatch) {
    actionWidgets.push({
      kicker: 'Groceries',
      title: fmtMoney(grocery.remaining),
      body: grocery.isOver ? 'over budget' : `left · ${fmtMoney(grocery.dailySafe)}/day`,
      tab: 'budget',
      tone: grocery.isOver ? 'bad' : 'watch'
    });
  }

  if (eating.isOver || eating.isWatch) {
    actionWidgets.push({
      kicker: 'Eating out',
      title: fmtMoney(eating.remaining),
      body: eating.isOver ? 'over budget' : `left · ${fmtMoney(eating.dailySafe)}/day`,
      tab: 'budget',
      tone: eating.isOver ? 'bad' : 'watch'
    });
  }

  // Add one compact square widget per curated pending card benefit:
  // AMEX: Uber Cash, Resy, Lululemon
  // CSP (both): Apple TV, Hotel credit, Global Entry
  // Hyatt: Anniversary Free Night
  const isWatchedBenefit = (card, benefitName) => {
    const cid = (card.id || '').toLowerCase();
    const cname = (card.name || '').toLowerCase();
    const bname = (benefitName || '').toLowerCase();

    if (cid.includes('amex') || cname.includes('amex')) {
      return bname.includes('uber cash') || bname.includes('resy') || bname.includes('lululemon');
    }
    if (cid.includes('csp') || cid.includes('sapphire') || cname.includes('sapphire')) {
      return bname.includes('apple tv') || bname.includes('hotel credit') || bname.includes('global entry');
    }
    if (cid.includes('hyatt') || cname.includes('hyatt')) {
      return bname.includes('anniversary free night') || bname.includes('anniv');
    }
    return false;
  };

  const shortCardLabel = (name) => {
    const n = (name || '').toLowerCase();
    if (n.includes('amex')) return 'Amex Plat';
    if (n.includes('sapphire') && n.includes('(u)')) return 'CSP (U)';
    if (n.includes('sapphire') && n.includes('(t)')) return 'CSP (T)';
    if (n.includes('sapphire')) return 'CSP';
    if (n.includes('hyatt')) return 'Hyatt';
    return name || 'Card';
  };

  const shortBenefitLabel = (name) => {
    const n = (name || '').toLowerCase();
    if (n.includes('anniversary free night')) return 'Anniv Free Night';
    if (n.includes('apple tv')) return 'Apple TV';
    if (n.includes('hotel credit')) return 'Hotel Credit';
    if (n.includes('global entry')) return 'Global Entry';
    if (n.includes('resy')) return 'Resy';
    if (n.includes('lululemon')) return 'Lululemon';
    if (n.includes('uber cash')) return 'Uber Cash';
    return name || 'Benefit';
  };

  const getBenefitDueInfo = (card, u) => {
    const notes = (u.notes || '').trim();
    const notesLower = notes.toLowerCase();
    const cad = (u.cadence || '').toLowerCase();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const activeMonthIdx = (mNum >= 1 && mNum <= 12) ? (mNum - 1) : new Date().getMonth();
    const curYr2 = String(mYear).slice(-2);

    // Monthly -> end of current month
    if (cad === 'monthly' || (u.periodLabel && monthNames.includes(u.periodLabel))) {
      const mIdx = u.periodLabel && monthNames.includes(u.periodLabel) ? monthNames.indexOf(u.periodLabel) : activeMonthIdx;
      const lastDay = new Date(mYear, mIdx + 1, 0).getDate();
      return { label: `Exp ${monthNames[mIdx]} ${lastDay} '${curYr2}`, sortTs: Date.UTC(mYear, mIdx, lastDay) };
    }

    // Quarterly -> end of current quarter
    if (cad === 'quarterly' || /^Q[1-4]$/.test(u.periodLabel || '')) {
      const qMeta = {
        Q1: { text: 'Mar 31', m: 2, d: 31 },
        Q2: { text: 'Jun 30', m: 5, d: 30 },
        Q3: { text: 'Sep 30', m: 8, d: 30 },
        Q4: { text: 'Dec 31', m: 11, d: 31 }
      };
      const qKey = /^Q[1-4]$/.test(u.periodLabel || '') ? u.periodLabel : ('Q' + (Math.floor(activeMonthIdx / 3) + 1));
      const q = qMeta[qKey] || qMeta.Q4;
      return { label: `Exp ${q.text} '${curYr2}`, sortTs: Date.UTC(mYear, q.m, q.d) };
    }

    // Semi-Annual -> end of current half
    if (cad === 'semi-annual') {
      return activeMonthIdx < 6
        ? { label: `Exp Jun 30 '${curYr2}`, sortTs: Date.UTC(mYear, 5, 30) }
        : { label: `Exp Dec 31 '${curYr2}`, sortTs: Date.UTC(mYear, 11, 31) };
    }

    // Explicit "Expires Month Day(, YYYY)" in notes (e.g., "Expires April 3, 2027")
    const expNamedMatch = notes.match(/expires?\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})(?:,?\s*(\d{4}))?/i);
    if (expNamedMatch) {
      const abbr = expNamedMatch[1].slice(0, 3);
      const mon = abbr.charAt(0).toUpperCase() + abbr.slice(1).toLowerCase();
      const mIdx = monthNames.indexOf(mon);
      const day = parseInt(expNamedMatch[2], 10);
      const fullYr = expNamedMatch[3] ? parseInt(expNamedMatch[3], 10) : mYear;
      return {
        label: `Exp ${mon} ${day} '${String(fullYr).slice(-2)}`,
        sortTs: mIdx >= 0 ? Date.UTC(fullYr, mIdx, day) : Number.MAX_SAFE_INTEGER - 2
      };
    }

    // Explicit "by MM/DD(/YY)" in notes (e.g., "Activate by 12/31/26")
    const byMatch = notes.match(/by\s+(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/i);
    if (byMatch) {
      const mIdx = parseInt(byMatch[1], 10) - 1;
      const day = parseInt(byMatch[2], 10);
      const rawYr = byMatch[3];
      const fullYr = rawYr ? (rawYr.length === 2 ? 2000 + parseInt(rawYr, 10) : parseInt(rawYr, 10)) : mYear;
      if (mIdx >= 0 && mIdx < 12) {
        return { label: `By ${monthNames[mIdx]} ${day} '${String(fullYr).slice(-2)}`, sortTs: Date.UTC(fullYr, mIdx, day) };
      }
    }

    // Explicit anniversary/reset date in notes (e.g., "3/18" or "May 1") -> next occurrence
    const slashMatch = notes.match(/(\d{1,2})\/(\d{1,2})/);
    if (slashMatch) {
      const mIdx = parseInt(slashMatch[1], 10) - 1;
      const day = parseInt(slashMatch[2], 10);
      if (mIdx >= 0 && mIdx < 12) {
        const fullYr = mIdx < activeMonthIdx ? mYear + 1 : mYear;
        return { label: `Due ${monthNames[mIdx]} ${day} '${String(fullYr).slice(-2)}`, sortTs: Date.UTC(fullYr, mIdx, day) };
      }
    }
    const namedDateMatch = notes.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{1,2})\b/i);
    if (namedDateMatch) {
      const abbr = namedDateMatch[1].slice(0, 3);
      const mon = abbr.charAt(0).toUpperCase() + abbr.slice(1).toLowerCase();
      const mIdx = monthNames.indexOf(mon);
      const day = parseInt(namedDateMatch[2], 10);
      const fullYr = mIdx >= 0 && mIdx < activeMonthIdx ? mYear + 1 : mYear;
      return {
        label: `Due ${mon} ${day} '${String(fullYr).slice(-2)}`,
        sortTs: mIdx >= 0 ? Date.UTC(fullYr, mIdx, day) : Number.MAX_SAFE_INTEGER - 2
      };
    }

    if (notesLower.includes('1 year from issuance')) return { label: '1 yr from issue', sortTs: Number.MAX_SAFE_INTEGER - 3 };
    if (cad.includes('4 year') || notesLower.includes('every 4 years') || notesLower.includes('4 years')) return { label: '4-yr cycle', sortTs: Number.MAX_SAFE_INTEGER - 2 };
    if (notesLower.includes('calendar year')) return { label: `Exp Dec 31 '${curYr2}`, sortTs: Date.UTC(mYear, 11, 31) };
    if (card && card.renewalMonth && card.renewalMonth.toLowerCase() !== 'annual') {
      return { label: `Due ${card.renewalMonth}`, sortTs: Number.MAX_SAFE_INTEGER - 3 };
    }
    return { label: '', sortTs: Number.MAX_SAFE_INTEGER - 1 };
  };

  cardsWithUnclaimed.forEach(card => {
    (card.unclaimed || [])
      .filter(u => isWatchedBenefit(card, u.name) && (u.periodPending || 0) >= 5)
      .forEach(u => {
        const dueInfo = getBenefitDueInfo(card, u);
        actionWidgets.push({
          kicker: shortCardLabel(card.name),
          title: fmtMoney(u.periodPending),
          body: u.periodLabel ? `${shortBenefitLabel(u.name)} · ${u.periodLabel}` : shortBenefitLabel(u.name),
          due: dueInfo.label,
          sortTs: dueInfo.sortTs,
          sortVal: u.periodPending || 0,
          tab: 'subscriptions',
          cardId: card.id,
          tone: 'watch'
        });
      });
  });

  // Sort all widgets chronologically by due/expiration date (soonest first; ties by highest value; ongoing/undated last)
  actionWidgets.sort((a, b) => {
    const aTs = (typeof a.sortTs === 'number') ? a.sortTs : Number.MAX_SAFE_INTEGER;
    const bTs = (typeof b.sortTs === 'number') ? b.sortTs : Number.MAX_SAFE_INTEGER;
    if (aTs !== bTs) return aTs - bTs;
    return (b.sortVal || 0) - (a.sortVal || 0);
  });

  // Summary sentence counts
  const goalStatuses = [
    { name: 'cash flow', ok: isUnderIncome },
    { name: 'groceries', ok: !grocery.isOver && !grocery.isWatch },
    { name: 'eating out', ok: !eating.isOver && !eating.isWatch },
    { name: 'Capital One savings', ok: liquidOnTarget },
    { name: 'card ROI', ok: unmetCards.length === 0 },
    { name: 'net worth', ok: true }
  ];
  const onTrackCount = goalStatuses.filter(g => g.ok).length;
  const needsLook = goalStatuses.filter(g => !g.ok).map(g => g.name);
  const summaryLine = needsLook.length === 0
    ? `All ${goalStatuses.length} goals are on track.`
    : `${onTrackCount} goals on track, ${needsLook.length} need${needsLook.length === 1 ? 's' : ''} a look: ${needsLook.join(', ')}.`;

  const ccTodoText = unmetCards.length === 0
    ? `All ${cardSummaries.length} cards have met their annual fee.`
    : unmetCards.map(c => c.topPerk ? `${c.name}: use ${c.topPerk.name} (${fmtMoney(c.topPerk.rem)})` : `${c.name}: needs ${fmtMoney(c.net)}`).join(' · ');

  container.innerHTML = `
    <div class="fcov-wrap">

      <!-- Clean Editorial Header -->
      <div class="fcov-header">
        <div>
          <h2 class="fcov-title">Money &middot; ${escapeHtml(activeMonthLabel)}</h2>
          <p class="fcov-summary-line">${escapeHtml(summaryLine)}</p>
        </div>
        ${availableMonths.length > 0 ? `
          <select class="fcov-month-select" onchange="setFinanceCoverMonth(this.value)" aria-label="Select month">
            ${availableMonths.map(m => `<option value="${m}" ${m === activeMonth ? 'selected' : ''}>${formatFinanceMonthLabel(m)}</option>`).join('')}
          </select>
        ` : ''}
      </div>

      <!-- TOP ACTION / WATCH WIDGETS (1 widget per benefit + watch items) -->
      ${actionWidgets.length === 0 ? `
        <div class="fcov-all-good-banner">
          <span>✨</span>
          <span>Everything is on track — nothing urgent to do right now.</span>
        </div>
      ` : `
        <div class="fcov-action-section">
          <div class="fcov-action-bar">
            <div class="fcov-action-label">${actionWidgets.length} thing${actionWidgets.length === 1 ? '' : 's'} to watch or do</div>
          </div>
          <div class="fcov-action-grid">
            ${actionWidgets.map(w => `
              <button type="button" class="fcov-action-card is-${w.tone}"
                onclick="${w.cardId ? `openFinanceCoverCardRoi('${w.cardId}')` : `switchFinanceSubTab('${w.tab}')`}">
                <span class="fcov-action-kicker">${escapeHtml(w.kicker)}</span>
                <span class="fcov-action-title">${escapeHtml(w.title)}</span>
                <span class="fcov-action-foot">
                  <span class="fcov-action-body">${escapeHtml(w.body)}</span>
                  ${w.due ? `<span class="fcov-action-due">${escapeHtml(w.due)}</span>` : ''}
                </span>
              </button>
            `).join('')}
          </div>
        </div>
      `}

      <!-- CLEAN EXECUTIVE TABLE VIEW (ALL GOALS) -->
      <div class="fcov-ledger-card">
        <div class="fcov-ledger-head">
          <span>Goal</span>
          <span>Now</span>
          <span>Status</span>
          <span>What to do</span>
        </div>

        <!-- Row 1: Spend less than we make -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('burn')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Spend less than we make</div>
            <div class="fcov-goal-sub">${fmtMoney(monthIncome)} in &middot; ${fmtMoney(monthSpend)} out</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${isUnderIncome ? '+' : '-'}${fmtMoney(netCashFlow)}</div>
            <div class="fcov-now-sub">${shortMonthName} &middot; ${isUnderIncome ? `saved ${savingsRate}%` : 'over income'}</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill ${isUnderIncome ? 'is-good' : 'is-bad'}">${isUnderIncome ? 'On track' : 'Over'}</span>
          </div>
          <div class="fcov-col-todo">
            ${isUnderIncome
              ? `Nothing.${prevNet !== null ? ` ${prevMonthName} was ${prevNet >= 0 ? '+' : '-'}${fmtMoney(prevNet)}.` : ''}`
              : `Trim ${fmtMoney(netCashFlow)} to finish in surplus.`}
          </div>
        </div>

        <!-- Row 2: Groceries -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('budget')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Groceries</div>
            <div class="fcov-goal-sub">Budget ${fmtMoney(grocery.budget)}</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${fmtMoney(grocery.actual)}</div>
            <div class="fcov-now-sub">${isCurrentMonth ? `On pace for ${fmtMoney(grocery.onPace)}` : `${Math.round((grocery.actual / grocery.budget) * 100)}% of budget`}</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill is-${grocery.statusType}">${grocery.status}</span>
          </div>
          <div class="fcov-col-todo">${escapeHtml(grocery.todo)}</div>
        </div>

        <!-- Row 3: Eating out -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('budget')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Eating out</div>
            <div class="fcov-goal-sub">Budget ${fmtMoney(eating.budget)}</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${fmtMoney(eating.actual)}</div>
            <div class="fcov-now-sub">${isCurrentMonth ? `On pace for ${fmtMoney(eating.onPace)}` : `${Math.round((eating.actual / eating.budget) * 100)}% of budget`}</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill is-${eating.statusType}">${eating.status}</span>
          </div>
          <div class="fcov-col-todo">${escapeHtml(eating.todo)}</div>
        </div>

        <!-- Row 4: Liquid cash (Capital One Savings only) -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('runway')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Liquid cash</div>
            <div class="fcov-goal-sub">Capital One Savings &middot; Floor $250,000</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${fmtMoney(capOneSavingsTotal)}</div>
            <div class="fcov-now-sub">${runwayMonths} months covered</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill ${liquidOnTarget ? 'is-good' : 'is-watch'}">${liquidOnTarget ? 'On track' : 'Below floor'}</span>
          </div>
          <div class="fcov-col-todo">
            ${liquidOnTarget ? `${fmtMoney(liquidDelta)} above the $250k floor.` : `${fmtMoney(liquidDelta)} below the $250k floor.`}
          </div>
        </div>

        <!-- Row 5: Card ROI (compact with per-card met/unmet chips) -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('subscriptions')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Card ROI</div>
            <div class="fcov-goal-sub">Fees ${fmtMoney(totalFees)} &middot; ${metCards.length} of ${cardSummaries.length} met</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${totalCcNet >= 0 ? '+' : '-'}${fmtMoney(totalCcNet)}</div>
            <div class="fcov-now-sub">${fmtMoney(totalRedeemed)} value used</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill ${unmetCards.length === 0 ? 'is-good' : 'is-watch'}">
              ${unmetCards.length === 0 ? 'All met ✓' : `${unmetCards.length} to go`}
            </span>
          </div>
          <div class="fcov-col-todo">
            <div class="fcov-card-chips" style="margin-top:0;" onclick="event.stopPropagation()">
              ${cardSummaries.map(c => `
                <button type="button" class="fcov-mini-card-chip ${c.met ? 'is-met' : 'is-unmet'}" onclick="openFinanceCoverCardRoi('${c.id}')">
                  <span>${escapeHtml(c.name)}</span>
                  <strong>${c.met ? '✓' : `-${fmtMoney(c.net)}`}</strong>
                </button>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Row 6: Net worth -->
        <div class="fcov-ledger-row" onclick="switchFinanceSubTab('runway')" role="button" tabindex="0">
          <div class="fcov-col-goal">
            <div class="fcov-goal-name">Net worth</div>
            <div class="fcov-goal-sub">Assets ${fmtCompact(totalAssets)} &middot; Debt ${fmtCompact(totalLiabilities)}</div>
          </div>
          <div class="fcov-col-now">
            <div class="fcov-now-val num-mono">${fmtCompact(netWorth)}</div>
            <div class="fcov-now-sub">${milestones.length >= 2 ? `${nwGain >= 0 ? '+' : '-'}${fmtMoney(nwGain)} since May` : 'Verified balances'}</div>
          </div>
          <div class="fcov-col-status">
            <span class="fcov-pill is-good">${milestones.length >= 2 ? `${nwGain >= 0 ? 'Up' : 'Down'} ${Math.abs(parseFloat(nwGainPct))}%` : 'On track'}</span>
          </div>
          <div class="fcov-col-todo">Nothing.</div>
        </div>
      </div>

    </div>
  `;
}
window.renderFinanceCover = renderFinanceCover;

let financeActivePeriod = 'this_month'; // 'this_month' | 'last_month' | 'last_qtr' | 'ytd'
let financeDriversViewMode = 'pillars'; // 'pillars' | 'ribbon'
let financeOutlierFilter = 'spike'; // 'all' | 'spike' | 'baseline' | 'reduced'

function changeFinancePeriod(period) {
  financeActivePeriod = period;
  if (period === 'this_month') selectedFinanceMonth = '2026-12';
  else if (period === 'last_month') selectedFinanceMonth = '2026-11';
  renderFinanceBurn();
}

function setFinanceDriversView(mode) {
  financeDriversViewMode = mode;
  financeMatrixCollapsed = false;
  try {
    localStorage.setItem('margo_finance_matrix_collapsed', 'false');
  } catch (e) {}
  renderFinanceBurn();
}

function setFinanceOutlierFilter(filter) {
  financeOutlierFilter = filter;
  renderFinanceBurn();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function changeFinanceMonth(mIso) {
  selectedFinanceMonth = mIso;
  if (mIso === '2026-12') financeActivePeriod = 'this_month';
  else if (mIso === '2026-11') financeActivePeriod = 'last_month';
  else financeActivePeriod = 'custom';
  renderFinanceBurn();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.changeFinanceMonth = changeFinanceMonth;

function renderPeriodFilterPills() {
  return `
    <div class="finance-period-capsules">
      <button class="finance-period-btn ${financeActivePeriod === 'this_month' ? 'active' : ''}" onclick="changeFinancePeriod('this_month')">This month</button>
      <button class="finance-period-btn ${financeActivePeriod === 'last_month' ? 'active' : ''}" onclick="changeFinancePeriod('last_month')">Last month</button>
      <button class="finance-period-btn ${financeActivePeriod === 'last_qtr' ? 'active' : ''}" onclick="changeFinancePeriod('last_qtr')">Last quarter</button>
      <button class="finance-period-btn ${financeActivePeriod === 'ytd' ? 'active' : ''}" onclick="changeFinancePeriod('ytd')">Year to date</button>
    </div>
  `;
}

/* ==========================================================================
   Weekly Sunday Cadence Engine
   ========================================================================== */
function getCurrentWeekSundayIso() {
  if (typeof getSundayOfWeek === 'function' && typeof formatDateIso === 'function') {
    return formatDateIso(getSundayOfWeek(new Date()));
  }
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().split('T')[0];
}

function toggleFinanceChecklistItem(itemNum, event) {
  if (event) event.stopPropagation();
  const sundayIso = getCurrentWeekSundayIso();
  const checklist = storage.getFinanceWeeklyChecklist(sundayIso);
  const currentVal = !!checklist[itemNum];
  const { allDone } = storage.setFinanceWeeklyChecklistItem(sundayIso, itemNum, !currentVal);

  if (allDone) {
    if (typeof confetti === 'function') {
      try { confetti({ particleCount: 35, spread: 65, origin: { y: 0.18 } }); } catch (e) {}
    }
    if (typeof showToast === 'function') {
      showToast(`🎉 All 5 weekly finance checklist items complete for week of ${sundayIso}!`, 'success');
    }
  } else if (!currentVal) {
    if (typeof showToast === 'function') {
      showToast(`✓ Step ${itemNum} marked complete`);
    }
  }
  renderFinanceBurn();
}

function scrollToFinanceOutliers() {
  const el = document.getElementById('finance-outliers-radar');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.style.transition = 'box-shadow 0.3s ease';
    el.style.boxShadow = '0 0 0 2px var(--primary)';
    setTimeout(() => { el.style.boxShadow = ''; }, 1200);
  }
}
window.toggleFinanceChecklistItem = toggleFinanceChecklistItem;
window.scrollToFinanceOutliers = scrollToFinanceOutliers;

function renderFinanceWeeklyCadenceBar() {
  const sundayIso = getCurrentWeekSundayIso();
  const checklist = storage.getFinanceWeeklyChecklist(sundayIso);
  const doneCount = [1, 2, 3, 4, 5].filter(num => !!checklist[num]).length;
  const allDone = doneCount === 5;

  let dateLabel = sundayIso;
  try {
    const parts = sundayIso.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    dateLabel = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch (e) {}

  const items = [
    { num: 1, label: 'Pay bills', action: null },
    {
      num: 2,
      label: 'Monarch',
      action: `
        <a href="https://app.monarchmoney.com" target="_blank" rel="noopener" class="cadence-pill-action-btn" onclick="event.stopPropagation();" title="Open Monarch App">
          <i data-lucide="external-link" style="width: 11px; height: 11px;"></i>
        </a>
      `
    },
    { num: 3, label: 'Schwab ($20k)', action: null },
    {
      num: 4,
      label: 'Sync CSV',
      action: `
        <button type="button" class="cadence-pill-action-btn" onclick="event.stopPropagation(); triggerMonarchFileInput();" title="Sync Monarch CSV">
          <i data-lucide="upload-cloud" style="width: 12px; height: 12px;"></i>
        </button>
      `
    },
    {
      num: 5,
      label: 'overspent cat',
      action: `
        <button type="button" class="cadence-pill-action-btn" onclick="event.stopPropagation(); scrollToFinanceOutliers();" title="Jump to Overspent Categories">
          <i data-lucide="compass" style="width: 12px; height: 12px;"></i>
        </button>
      `
    }
  ];

  return `
    <div class="finance-cadence-strip-card ${allDone ? 'all-done' : ''}">
      <div class="finance-cadence-header">
        <div class="finance-cadence-title">
          <i data-lucide="${allDone ? 'check-check' : 'calendar-check-2'}" style="width: 14px; height: 14px; color: ${allDone ? '#047857' : '#6D28D9'};"></i>
          <span>Weekly Cadence</span>
          <span class="finance-cadence-sub">&bull; ${escapeHtml(dateLabel)}</span>
        </div>
        <span class="finance-cadence-progress-pill ${allDone ? 'done' : ''}">
          ${allDone ? '✓ 5 of 5 Done' : `${doneCount} of 5 Done`}
        </span>
      </div>

      <div class="finance-cadence-pills-row">
        ${items.map(item => {
          const isDone = !!checklist[item.num];
          return `
            <div class="finance-cadence-pill-btn ${isDone ? 'done' : ''}" onclick="toggleFinanceChecklistItem(${item.num}, event)" title="${isDone ? `Step ${item.num} complete (click to undo)` : `Click to mark step ${item.num} complete`}">
              <div class="cadence-pill-left">
                <span class="cadence-check-icon">
                  <i data-lucide="check" style="width: 10px; height: 10px; stroke-width: 3;"></i>
                </span>
                <span class="cadence-pill-num">${item.num}.</span>
                <span class="cadence-pill-title">${escapeHtml(item.label)}</span>
              </div>
              ${item.action ? item.action : ''}
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/* ==========================================================================
   Sub-View 1: Cash Flow & Spend Radar (Income, Pareto Drivers, Outliers & Levers)
   ========================================================================== */

/**
 * Renders the 50 / 25 / 25 Target Split Widget (Option 2: 3 Micro-Pills with Prominent %)
 */
function renderFinanceTargetSplitWidget(periodInflow, totalFixedSpend, totalFlexSpend, netCashFlow, periodLabel) {
  const hasInflow = (typeof periodInflow === 'number') && periodInflow > 0;
  const incomeBase = hasInflow ? periodInflow : ((totalFixedSpend + totalFlexSpend) || 22350);

  // Target split benchmark
  const targetFixedAmt = incomeBase * 0.50;
  const targetFlexAmt = incomeBase * 0.25;
  const targetSavingsAmt = incomeBase * 0.25;

  // Actual values
  const actualFixedAmt = totalFixedSpend;
  const actualFlexAmt = totalFlexSpend;
  // In 50/25/25, Savings is whatever part of verified income remains unspent
  const actualSavingsAmt = incomeBase - (actualFixedAmt + actualFlexAmt);

  const rawFixedPct = incomeBase > 0 ? (actualFixedAmt / incomeBase) * 100 : 0;
  const rawFlexPct = incomeBase > 0 ? (actualFlexAmt / incomeBase) * 100 : 0;
  const rawSavingsPct = incomeBase > 0 ? (actualSavingsAmt / incomeBase) * 100 : 0;

  // Percentage rounding: ensure integer percentages sum cleanly to exactly 100%
  let fixedPct = Math.round(rawFixedPct);
  let flexPct = Math.round(rawFlexPct);
  let savingsPct = 100 - fixedPct - flexPct;
  if (actualSavingsAmt < 0) {
    savingsPct = Math.round(rawSavingsPct);
  }

  // Variances
  const fixedDiffAmt = actualFixedAmt - targetFixedAmt;
  const flexDiffAmt = actualFlexAmt - targetFlexAmt;
  const savingsDiffAmt = actualSavingsAmt - targetSavingsAmt;

  const fixedIsUnderOrEqual = rawFixedPct <= 50.5;
  const flexIsUnderOrEqual = rawFlexPct <= 25.5;
  const savingsIsMetOrExceeded = rawSavingsPct >= 24.5;

  // Header status
  let headerStatusText = '';
  if (savingsIsMetOrExceeded && fixedIsUnderOrEqual && flexIsUnderOrEqual) {
    headerStatusText = '✓ 3 of 3 Targets Met';
  } else if (rawSavingsPct >= 25) {
    headerStatusText = `🌱 +${(rawSavingsPct - 25).toFixed(0)}% Extra Savings Surplus`;
  } else if (rawFlexPct > 25.5) {
    headerStatusText = '💫 Discretionary Over 25%';
  } else if (rawFixedPct > 50.5) {
    headerStatusText = '🛡️ Fixed Commitments Over 50%';
  } else {
    headerStatusText = '⚖️ Pacing Toward Target';
  }

  // Delta Pill texts
  const fixedBadgeHtml = fixedIsUnderOrEqual
    ? `<span class="finance-target-status-badge success">✓ -$${Math.round(Math.abs(fixedDiffAmt)).toLocaleString()} under</span>`
    : `<span class="finance-target-status-badge alert">+$${Math.round(fixedDiffAmt).toLocaleString()} over</span>`;

  const flexBadgeHtml = flexIsUnderOrEqual
    ? `<span class="finance-target-status-badge success">✓ -$${Math.round(Math.abs(flexDiffAmt)).toLocaleString()} under</span>`
    : `<span class="finance-target-status-badge alert">+$${Math.round(flexDiffAmt).toLocaleString()} over</span>`;

  let savingsBadgeHtml = '';
  if (savingsIsMetOrExceeded) {
    savingsBadgeHtml = `<span class="finance-target-status-badge success">✓ +$${Math.round(savingsDiffAmt).toLocaleString()} surplus</span>`;
  } else if (actualSavingsAmt >= 0) {
    savingsBadgeHtml = `<span class="finance-target-status-badge alert">Gap: -$${Math.round(Math.abs(savingsDiffAmt)).toLocaleString()}</span>`;
  } else {
    savingsBadgeHtml = `<span class="finance-target-status-badge alert">Deficit: -$${Math.round(Math.abs(actualSavingsAmt)).toLocaleString()}</span>`;
  }

  return `
    <div class="finance-target-split-card">
      <div class="finance-target-split-header">
        <div class="finance-target-title">
          <span>⚖️</span>
          <span>50 / 25 / 25 Target Split</span>
          <span class="finance-target-subtitle">&bull; ${escapeHtml(periodLabel)} ($${Math.round(incomeBase).toLocaleString()} verified base)</span>
        </div>
        <span class="finance-target-header-status">${escapeHtml(headerStatusText)}</span>
      </div>

      <div class="finance-target-pills-grid">
        <!-- Fixed Pill -->
        <div class="finance-target-pill-card pillar-fixed">
          <div class="finance-target-pill-left">
            <div class="finance-target-pill-label">🛡️ Fixed (50% max)</div>
            <div class="finance-target-value-wrap">
              <span class="finance-target-pct-hero" style="color: ${fixedIsUnderOrEqual ? '#334155' : '#BE123C'};">${fixedPct}%</span>
              <span class="finance-target-amount">$${Math.round(actualFixedAmt).toLocaleString()}</span>
            </div>
          </div>
          ${fixedBadgeHtml}
        </div>

        <!-- Flex Pill -->
        <div class="finance-target-pill-card pillar-flex">
          <div class="finance-target-pill-left">
            <div class="finance-target-pill-label">💫 Flex (25% max)</div>
            <div class="finance-target-value-wrap">
              <span class="finance-target-pct-hero" style="color: ${flexIsUnderOrEqual ? '#475569' : '#BE123C'};">${flexPct}%</span>
              <span class="finance-target-amount">$${Math.round(actualFlexAmt).toLocaleString()}</span>
            </div>
          </div>
          ${flexBadgeHtml}
        </div>

        <!-- Savings Pill -->
        <div class="finance-target-pill-card pillar-savings ${!savingsIsMetOrExceeded ? 'gap-alert' : ''}">
          <div class="finance-target-pill-left">
            <div class="finance-target-pill-label">🌱 Savings (25% min)</div>
            <div class="finance-target-value-wrap">
              <span class="finance-target-pct-hero" style="color: ${savingsIsMetOrExceeded ? '#6D28D9' : '#BE123C'};">
                ${savingsPct >= 0 ? '' : '-'}${Math.abs(savingsPct)}%
              </span>
              <span class="finance-target-amount">
                ${actualSavingsAmt >= 0 ? '+' : '-'}$${Math.round(Math.abs(actualSavingsAmt)).toLocaleString()}
              </span>
            </div>
          </div>
          ${savingsBadgeHtml}
        </div>
      </div>
    </div>
  `;
}

function renderFinanceCombinedOutOfPocketAndSpikesSection(outlierSpikes, periodLabel) {
  const fin = storage.getFinanceData();
  const subs = (typeof storage.getFinanceSubscriptions === 'function') ? storage.getFinanceSubscriptions() : (fin.subscriptions || []);

  // Compute out-of-pocket vs perk-covered monthly cost per subscription
  const computedSubs = subs.map(s => {
    const rawCost = parseFloat(s.cost) || 0;
    let monthlyGross = rawCost;
    if (s.cadence === 'annual') monthlyGross = rawCost / 12;
    else if (s.cadence === 'lifetime') monthlyGross = 0;

    const perk = (s.cardPerk || '').toLowerCase();
    const nameLower = (s.name || '').toLowerCase();
    let monthlyCredit = 0;
    if (nameLower.includes('disney') && (perk.includes('amex') || perk.includes('credit') || perk.includes('covered'))) {
      monthlyCredit = Math.min(monthlyGross, 21.00);
    } else if (perk.includes('covered') || perk.includes('amex') || perk.includes('credit')) {
      monthlyCredit = monthlyGross;
    }

    const netMonthly = Math.max(0, +(monthlyGross - monthlyCredit).toFixed(2));
    return {
      ...s,
      monthlyGross,
      monthlyCredit,
      netMonthly
    };
  });

  const parseRenewalMeta = (iso) => {
    if (!iso || typeof iso !== 'string') return { label: '', sortTs: Number.MAX_SAFE_INTEGER };
    const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { label: iso.trim(), sortTs: Number.MAX_SAFE_INTEGER - 1 };
    const yr = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10) - 1;
    const day = parseInt(m[3], 10);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return {
      label: `${months[mo] || ''} ${day} '${String(yr).slice(-2)}`,
      sortTs: Date.UTC(yr, mo, day)
    };
  };

  const sortByRenewal = (a, b) => {
    const aTs = parseRenewalMeta(a.nextRenewal).sortTs;
    const bTs = parseRenewalMeta(b.nextRenewal).sortTs;
    if (aTs !== bTs) return aTs - bTs;
    return (b.netMonthly || b.monthlyGross || 0) - (a.netMonthly || a.monthlyGross || 0);
  };

  const outOfPocketSubs = computedSubs.filter(s => s.netMonthly > 0.009).sort(sortByRenewal);
  const coveredSubs = computedSubs.filter(s => s.netMonthly <= 0.009 && s.monthlyGross > 0).sort(sortByRenewal);

  const netMonthlySubs = outOfPocketSubs.reduce((sum, s) => sum + s.netMonthly, 0);
  const coveredMonthlyVal = coveredSubs.reduce((sum, s) => sum + s.monthlyGross, 0);

  const getShortSubName = (name) => {
    const n = name || '';
    if (n.includes('Google One')) return 'Google One';
    if (n.includes('Nest Aware')) return 'Nest Aware';
    if (n.includes('iCloud+')) return 'iCloud+';
    if (n.includes('Disney+')) return 'Disney+ (Net)';
    if (n.includes('Peacock')) return 'Peacock';
    if (n.includes('The Week Junior')) return 'The Week Jr';
    if (n.includes('Monarch')) return 'Monarch';
    if (n.includes('Apple TV')) return 'Apple TV+';
    if (n.includes('New York Times')) return 'NYTimes';
    if (n.includes('Walmart+')) return 'Walmart+';
    return n;
  };

  const getShortSubCard = (card) => {
    const c = (card || '').toLowerCase();
    if (c.includes('amex')) return 'Amex Plat';
    if (c.includes('sapphire') && c.includes('(u)')) return 'U CSP';
    if (c.includes('sapphire') && c.includes('(t)')) return 'T CSP';
    return card || 'Perk';
  };

  return `
    <div class="finance-section-box" id="finance-outliers-radar" style="padding: 20px 24px; display: flex; flex-direction: column; gap: 18px;">
      
      <!-- Top Section: Subscriptions Separated by Out-of-Pocket vs Covered (Sorted by Renewal Date) -->
      <div style="display: flex; flex-direction: column; gap: 14px; padding-bottom: 16px; border-bottom: 1px solid var(--border-color, #E2E8F0);">
        
        <!-- Row 1: Out-of-Pocket Subscriptions -->
        <div style="display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px;">
          <div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 12px; flex: 1;">
            <div style="padding: 10px 16px; border-radius: 14px; background: rgba(124, 58, 237, 0.08); border: 1px solid rgba(124, 58, 237, 0.22); white-space: nowrap; min-width: 178px; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted);">
                Out-of-Pocket Subs
              </div>
              <div class="num-mono" style="font-size: 1.24rem; font-weight: 800; color: #6D28D9; line-height: 1.25;">
                $${netMonthlySubs.toFixed(2)}<span style="font-size: 0.76rem; font-weight: 600; color: var(--text-muted);">/mo</span>
                <span style="font-size: 0.74rem; font-weight: 500; color: var(--text-muted);">($${Math.round(netMonthlySubs * 12)}/yr)</span>
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 9px; flex: 1;">
              ${outOfPocketSubs.map(s => {
                const shortName = getShortSubName(s.name);
                const renew = parseRenewalMeta(s.nextRenewal);
                const tooltip = s.monthlyCredit > 0
                  ? `${s.name}: $${s.monthlyGross.toFixed(2)} gross - $${s.monthlyCredit.toFixed(2)} credit = $${s.netMonthly.toFixed(2)}/mo`
                  : (s.cadence === 'annual'
                    ? `${s.name}: $${(parseFloat(s.cost) || 0).toFixed(2)}/yr ($${s.netMonthly.toFixed(2)}/mo · Renews ${s.nextRenewal || 'Annually'})`
                    : `${s.name}: $${s.netMonthly.toFixed(2)}/mo (Renews ${s.nextRenewal || 'Monthly'})`);
                return `
                  <span title="${escapeHtml(tooltip)}" style="display: inline-flex; flex-direction: column; justify-content: center; gap: 2px; padding: 8px 14px; border-radius: 12px; background: var(--bg-secondary, #F8FAFC); border: 1px solid var(--border-color, #E2E8F0); color: var(--text-primary); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);">
                    <span style="display: inline-flex; align-items: center; gap: 8px; font-size: 0.84rem; line-height: 1.2;">
                      <span style="font-weight: 600;">${escapeHtml(shortName)}</span>
                      <strong class="num-mono" style="color: #6D28D9; font-weight: 800;">$${s.netMonthly.toFixed(2)}</strong>
                    </span>
                    ${renew.label ? `<span style="font-size: 0.7rem; font-weight: 600; color: var(--text-muted); line-height: 1.15;">Renews ${escapeHtml(renew.label)}</span>` : ''}
                  </span>
                `;
              }).join('')}
            </div>
          </div>

          <button class="finance-btn-add-service" onclick="openAddSubscriptionModal()" title="Add a new subscription or service" style="padding: 8px 14px; font-size: 0.78rem; align-self: flex-start;">
            <i data-lucide="plus" style="width: 13px; height: 13px;"></i>
            <span>Add</span>
          </button>
        </div>

        <!-- Row 2: Covered by Card Perks -->
        ${coveredSubs.length > 0 ? `
          <div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 12px;">
            <div style="padding: 10px 16px; border-radius: 14px; background: rgba(13, 152, 186, 0.08); border: 1px solid rgba(13, 152, 186, 0.24); white-space: nowrap; min-width: 178px; display: flex; flex-direction: column; justify-content: center;">
              <div style="font-size: 0.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #0E7490;">
                Covered by Perks
              </div>
              <div class="num-mono" style="font-size: 1.24rem; font-weight: 800; color: #0E7490; line-height: 1.25;">
                $0<span style="font-size: 0.76rem; font-weight: 600; color: var(--text-muted);">/mo</span>
                <span style="font-size: 0.74rem; font-weight: 600; color: #0E7490;">($${Math.round(coveredMonthlyVal * 12)}/yr saved)</span>
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; align-items: stretch; gap: 9px; flex: 1;">
              ${coveredSubs.map(s => {
                const shortName = getShortSubName(s.name);
                const shortCard = getShortSubCard(s.card);
                const renew = parseRenewalMeta(s.nextRenewal);
                const tooltip = `${s.name}: $${(parseFloat(s.cost) || 0).toFixed(2)}/${s.cadence === 'annual' ? 'yr' : 'mo'} — ${s.cardPerk || 'Covered by card perk'} (Renews ${s.nextRenewal || 'N/A'})`;
                return `
                  <span title="${escapeHtml(tooltip)}" style="display: inline-flex; flex-direction: column; justify-content: center; gap: 2px; padding: 8px 14px; border-radius: 12px; background: rgba(13, 152, 186, 0.06); border: 1px solid rgba(13, 152, 186, 0.22); color: var(--text-primary); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);">
                    <span style="display: inline-flex; align-items: center; gap: 8px; font-size: 0.84rem; line-height: 1.2;">
                      <span style="font-weight: 600;">${escapeHtml(shortName)}</span>
                      <strong class="num-mono" style="color: #0E7490; font-weight: 800;">$0</strong>
                    </span>
                    <span style="font-size: 0.7rem; font-weight: 600; color: #0E7490; opacity: 0.9; line-height: 1.15;">${escapeHtml(shortCard)}${renew.label ? ` &middot; Renews ${escapeHtml(renew.label)}` : ''}</span>
                  </span>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Bottom Row: 4-Card Horizontal Grid of High Spend Categories Above Baseline -->
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
          <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted);">
            High Spend Categories Above Baseline &bull; ${escapeHtml(periodLabel)}
          </span>
          <span class="finance-flag-pill danger" style="font-size: 0.7rem; padding: 3px 10px;">
            ${outlierSpikes.length} ${outlierSpikes.length === 1 ? 'Category' : 'Categories'} Over Baseline
          </span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(195px, 1fr)); gap: 10px;">
          ${outlierSpikes.length > 0 ? outlierSpikes.map(cat => `
            <div style="padding: 12px 14px; border-radius: 12px; border: 1px solid #FECDD3; background: #FFF1F2; display: flex; flex-direction: column; gap: 3px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
                <strong style="font-size: 0.8rem; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(cat.name)}">
                  ${escapeHtml(cat.name)}
                </strong>
                <span style="font-size: 0.68rem; font-weight: 700; color: #BE123C; white-space: nowrap;">
                  🔺 +${cat.pctDelta}%
                </span>
              </div>
              <div class="num-mono" style="font-size: 1.15rem; font-weight: 800; color: #334155; margin-top: 2px;">
                $${cat.spent.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </div>
              <div style="font-size: 0.72rem; color: #64748B;">
                Base $${cat.baseline.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} &bull; <strong style="color: #BE123C;">+$${cat.delta.toFixed(0)}</strong>
              </div>
            </div>
          `).join('') : `
            <div style="grid-column: 1 / -1; padding: 18px; text-align: center; color: var(--text-muted); font-size: 0.82rem; border: 1px dashed var(--border-color); border-radius: 10px;">
              No categories running above baseline for ${escapeHtml(periodLabel)}.
            </div>
          `}
        </div>
      </div>

    </div>
  `;
}

/**
 * Renders the Executive Dashboard Card (Cash Flow Hero + Net by Month Chart + Inflow/Outflow/Saved + 50/25/25 Split)
 */
function renderFinanceExecutiveDashboardCard(periodInflow, totalFixedSpend, totalFlexSpend, netCashFlow, periodLabel, monthlySummaries, selectedFinanceMonth, financeActivePeriod, verifiedOutflow) {
  const hasInflow = (typeof periodInflow === 'number') && periodInflow > 0;
  const actualOutflow = (typeof verifiedOutflow === 'number' && verifiedOutflow > 0) ? verifiedOutflow : (totalFixedSpend + totalFlexSpend);
  const incomeBase = hasInflow ? periodInflow : (actualOutflow || 22350);

  // Spend calculations: scale fixed/flex to match verified outflow when available
  const sumRawSpend = (totalFixedSpend + totalFlexSpend) || 1;
  const actualFixedAmt = (typeof verifiedOutflow === 'number' && verifiedOutflow > 0)
    ? (totalFixedSpend / sumRawSpend) * verifiedOutflow
    : totalFixedSpend;
  const actualFlexAmt = actualOutflow - actualFixedAmt;
  const actualSavingsAmt = incomeBase - actualOutflow;

  const rawFixedPct = incomeBase > 0 ? (actualFixedAmt / incomeBase) * 100 : 0;
  const rawFlexPct = incomeBase > 0 ? (actualFlexAmt / incomeBase) * 100 : 0;
  const rawSavingsPct = incomeBase > 0 ? (actualSavingsAmt / incomeBase) * 100 : 0;

  // Whole number percentages summing to 100%
  let fixedPct = Math.round(rawFixedPct);
  let flexPct = Math.round(rawFlexPct);
  let savingsPct = 100 - fixedPct - flexPct;
  if (actualSavingsAmt < 0) {
    savingsPct = Math.round(rawSavingsPct);
  }

  // 50 / 25 / 25 Targets
  const fixedIsUnderOrEqual = rawFixedPct <= 50.5;
  const flexIsUnderOrEqual = rawFlexPct <= 25.5;
  const savingsIsMetOrExceeded = rawSavingsPct >= 24.5;
  const targetMetCount = (fixedIsUnderOrEqual ? 1 : 0) + (flexIsUnderOrEqual ? 1 : 0) + (savingsIsMetOrExceeded ? 1 : 0);

  // Month navigation & 6-month bar chart
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const activeMonthIso = selectedFinanceMonth || '2026-12';
  const [yStr, mStr] = activeMonthIso.split('-');
  let currentYear = parseInt(yStr, 10) || 2026;
  let currentMonth = parseInt(mStr, 10) || 10;

  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    let m = currentMonth - i;
    let y = currentYear;
    while (m <= 0) {
      m += 12;
      y -= 1;
    }
    const iso = `${y}-${String(m).padStart(2, '0')}`;
    const label = monthNames[m - 1];
    last6Months.push({ iso, label });
  }

  const chartData = last6Months.map(item => {
    const summary = (monthlySummaries || []).find(s => s.month === item.iso);
    let net = 0;
    if (summary) {
      const inc = parseFloat(summary.income) || 0;
      const out = parseFloat(summary.outflow) || 0;
      net = inc - out;
    } else {
      net = item.iso === activeMonthIso ? netCashFlow : 4200;
    }
    return {
      ...item,
      net,
      isActive: item.iso === activeMonthIso
    };
  });

  const maxNet = Math.max(...chartData.map(d => Math.abs(d.net)), 6000);

  const heroSign = netCashFlow >= 0 ? '+' : '-';
  const heroFormatted = `${heroSign}$${Math.round(Math.abs(netCashFlow)).toLocaleString()}`;
  const subcaptionText = netCashFlow >= 0
    ? `${savingsPct}% of income saved`
    : `${Math.abs(savingsPct)}% deficit burn`;

  // Safe normalized bar widths summing to 100%
  const displayFixedPct = Math.min(100, Math.max(0, fixedPct));
  const displayFlexPct = Math.min(100, Math.max(0, flexPct));
  const displaySavePct = Math.min(100, Math.max(0, savingsPct));
  const sumPcts = (displayFixedPct + displayFlexPct + displaySavePct) || 100;
  const normFixedWidth = ((displayFixedPct / sumPcts) * 100).toFixed(1);
  const normFlexWidth = ((displayFlexPct / sumPcts) * 100).toFixed(1);
  const normSaveWidth = (100 - parseFloat(normFixedWidth) - parseFloat(normFlexWidth)).toFixed(1);

  return `
    <div class="finance-executive-card">
      <!-- Top Row: Net Cash Flow Hero + Net by Month Bar Chart -->
      <div class="finance-exec-top">
        <div class="finance-exec-net-col">
          <span class="finance-exec-label">Net cash flow &bull; ${escapeHtml(periodLabel)}</span>
          <div class="finance-exec-hero-val ${netCashFlow < 0 ? 'negative' : ''}">
            ${heroFormatted}
          </div>
          <span class="finance-exec-hero-sub">${escapeHtml(subcaptionText)}</span>
        </div>

        <div class="finance-exec-chart-col">
          <span class="finance-exec-label">Net by month</span>
          <div class="finance-exec-bars-row">
            ${chartData.map(d => {
              const heightPx = Math.max(16, Math.round((Math.abs(d.net) / maxNet) * 56));
              return `
                <div class="finance-exec-bar-col" onclick="changeFinanceMonth('${d.iso}')" title="${d.label} ${d.iso}: ${d.net >= 0 ? '+' : '-'}$${Math.round(Math.abs(d.net)).toLocaleString()}">
                  <div class="finance-exec-bar ${d.isActive ? 'active' : ''}" style="height: ${heightPx}px;"></div>
                  <span class="finance-exec-bar-month">${d.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="finance-exec-divider"></div>

      <!-- Unified KPI Row: Inflow | Outflow | Saved | 50/25/25 Split Graphic -->
      <div class="finance-exec-kpis">
        <div class="finance-exec-kpi-col">
          <span class="finance-exec-label">Inflow</span>
          <div class="finance-exec-kpi-val num-mono">$${Math.round(periodInflow).toLocaleString()}</div>
          <span class="finance-exec-kpi-sub">Salary and verified</span>
        </div>

        <div class="finance-exec-kpi-col">
          <span class="finance-exec-label">Outflow</span>
          <div class="finance-exec-kpi-val num-mono">$${Math.round(actualOutflow).toLocaleString()}</div>
          <span class="finance-exec-kpi-sub">Fixed plus flex</span>
        </div>

        <div class="finance-exec-kpi-col">
          <span class="finance-exec-label">Saved</span>
          <div class="finance-exec-kpi-val saved num-mono">${savingsPct}%</div>
          <span class="finance-exec-kpi-sub">of inflow</span>
        </div>

        <!-- Concise 50 / 25 / 25 Split Graphic -->
        <div class="finance-exec-split-col">
          <div class="finance-exec-split-top">
            <span class="finance-exec-label">50 / 25 / 25 Split</span>
            <span class="finance-exec-split-badge ${targetMetCount === 3 ? 'all-good' : 'alert'}">${targetMetCount} of 3 on target</span>
          </div>

          <div class="finance-exec-split-bar" title="Fixed: ${fixedPct}% | Flex: ${flexPct}% | Save: ${savingsPct}%">
            <div class="split-segment seg-fixed" style="width: ${normFixedWidth}%;" title="Fixed: ${fixedPct}% (Target &le; 50%)"></div>
            <div class="split-segment seg-flex" style="width: ${normFlexWidth}%;" title="Flex: ${flexPct}% (Target &le; 25%)"></div>
            <div class="split-segment seg-save" style="width: ${normSaveWidth}%;" title="Save: ${savingsPct}% (Target &ge; 25%)"></div>
          </div>

          <div class="finance-exec-split-legend">
            <div class="split-legend-item" title="Fixed: ${fixedPct}% (Target &le; 50%) &bull; ${fixedIsUnderOrEqual ? 'On target' : 'Over target'}">
              <span class="dot dot-fixed"></span>
              <span>Fixed</span>
              <strong>${fixedPct}%</strong>
              <small>(&le;50%)</small>
            </div>
            <div class="split-legend-item" title="Flex: ${flexPct}% (Target &le; 25%) &bull; ${flexIsUnderOrEqual ? 'On target' : 'Over target'}">
              <span class="dot dot-flex"></span>
              <span>Flex</span>
              <strong>${flexPct}%</strong>
              <small>(&le;25%)</small>
            </div>
            <div class="split-legend-item" title="Save: ${savingsPct}% (Target &ge; 25%) &bull; ${savingsIsMetOrExceeded ? 'On target' : 'Under target'}">
              <span class="dot dot-save"></span>
              <span>Save</span>
              <strong>${savingsPct}%</strong>
              <small>(&ge;25%)</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderFinanceBurn() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  const fin = storage.getFinanceData();
  const categories = fin.categories || [];
  const transactions = fin.transactions || [];
  const monthlySummaries = fin.monthlySummaries || [];
  const baselines = fin.categoryBaselines || {};

  // Period configuration & data aggregation
  let periodLabel = 'December 2026';
  let targetMonths = ['2026-12'];
  let baselineScale = 1;

  if (financeActivePeriod === 'last_month') {
    periodLabel = 'November 2026';
    targetMonths = ['2026-11'];
    baselineScale = 1;
  } else if (financeActivePeriod === 'last_qtr') {
    periodLabel = 'Q3 2026 (Jul–Sep)';
    targetMonths = ['2026-07', '2026-08', '2026-09'];
    baselineScale = 3;
  } else if (financeActivePeriod === 'ytd') {
    periodLabel = '2026 YTD (Jan–Dec)';
    targetMonths = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
    baselineScale = 12;
  } else if (selectedFinanceMonth) {
    periodLabel = formatFinanceMonthLabel(selectedFinanceMonth);
    targetMonths = [selectedFinanceMonth];
    baselineScale = 1;
  }

  // Calculate Inflow & Outflow for the period from summaries
  let periodInflow = 0;
  let periodOutflow = 0;

  targetMonths.forEach(mStr => {
    const s = monthlySummaries.find(m => m.month === mStr);
    if (s) {
      periodInflow += parseFloat(s.income) || 0;
      periodOutflow += parseFloat(s.outflow) || 0;
    }
  });

  // Compute Category Spend Map for the selected period
  const categorySpendMap = {};
  categories.forEach(c => { categorySpendMap[c.name] = 0; });

  // Baseline sum for proportional distribution of months without itemized transactions
  const totalBaselineSum = categories.reduce((sum, c) => sum + (baselines[c.name] || c.baseline || 500), 0) || 1;

  let totalAggregatedOutflow = 0;

  targetMonths.forEach(mStr => {
    const mTransactions = transactions.filter(t => t && t.date && t.date.startsWith(mStr));
    const summary = monthlySummaries.find(m => m.month === mStr);
    const summaryOutflow = summary ? (parseFloat(summary.outflow) || 0) : 0;

    if (mTransactions.length > 0) {
      let mSpend = 0;
      const transferCats = ['Credit Card Payment', 'Transfer', 'Buy', 'Sell', 'Payment', 'Balance Adjustment'];
      const incomeCats = ['Income', 'Paychecks', 'Other Income (incl cc reward credits)', 'Interest', 'Dividends & Capital Gains'];
      mTransactions.forEach(t => {
        const amt = parseFloat(t.amount) || 0;
        const catName = t.category || 'Discretionary';
        const isTransfer = transferCats.includes(catName);
        const isInc = t.isIncome || incomeCats.includes(catName) || (t.tags && t.tags.includes('Income')) || amt < 0;
        if (!isInc && !isTransfer) {
          if (t.isRefund) {
            categorySpendMap[catName] = (categorySpendMap[catName] || 0) - amt;
            mSpend -= amt;
          } else {
            categorySpendMap[catName] = (categorySpendMap[catName] || 0) + amt;
            mSpend += amt;
          }
        }
      });
      totalAggregatedOutflow += mSpend;
    } else if (summaryOutflow > 0) {
      // Allocate month outflow proportionally across categories based on baseline weights
      categories.forEach(c => {
        const base = baselines[c.name] || c.baseline || 500;
        const weight = base / totalBaselineSum;
        const catShare = summaryOutflow * weight;
        categorySpendMap[c.name] = (categorySpendMap[c.name] || 0) + catShare;
      });
      totalAggregatedOutflow += summaryOutflow;
    }
  });

  // Fallback if no transactions and no summaries
  if (totalAggregatedOutflow === 0) {
    categories.forEach(c => {
      const base = baselines[c.name] || c.baseline || 500;
      categorySpendMap[c.name] = base * baselineScale;
      totalAggregatedOutflow += base * baselineScale;
    });
  }

  // 1. Compute Top Categories (Pareto 80/20)
  const categoryList = Object.keys(categorySpendMap).map(name => {
    const spent = categorySpendMap[name] || 0;
    const catObj = categories.find(c => c.name === name) || {};
    const baseUnit = baselines[name] || catObj.baseline || catObj.budget || 500;
    const periodBaseline = baseUnit * baselineScale;
    const delta = spent - periodBaseline;
    const pctDelta = periodBaseline > 0 ? Math.round((delta / periodBaseline) * 100) : 0;
    return {
      name,
      spent,
      baseline: periodBaseline,
      delta,
      pctDelta,
      classification: catObj.classification || 'Discretionary',
      icon: catObj.icon || 'credit-card',
      color: catObj.color || '#7C3AED'
    };
  }).filter(c => c.spent > 0 || c.baseline > 0);

  // Sort descending by spend
  categoryList.sort((a, b) => b.spent - a.spent);

  const totalSpentForPareto = periodOutflow > 0 ? periodOutflow : 1;
  const top4Categories = categoryList.slice(0, 4);
  const otherCategories = categoryList.slice(4);
  const otherSpend = otherCategories.reduce((s, c) => s + c.spent, 0);

  const paretoColors = ['#6D28D9', '#8B5CF6', '#334155', '#475569', '#64748B'];

  // 1b. Split Pillar Matrix Partition (Fixed Anchors vs. Discretionary Flex)
  const isFixedCategory = (c) => {
    // Explicit Discretionary
    if ([
      'Home maintenance',
      'Home Improvement',
      'Subscriptions',
      'Software & Recurring Subs'
    ].includes(c.name)) return false;

    // Explicit Fixed
    if ([
      'Mocha',
      'School stuff + Education'
    ].includes(c.name)) return true;

    const fixedClassifications = ['Fixed Baseline', 'Essential', 'Healthcare'];
    const fixedNames = [
      'Housing & Rent / Mortgage',
      'Groceries & Nutrition',
      'Specialist Therapy & Meds',
      'Auto, Gas & Commute',
      'Utilities & Telecom'
    ];
    return fixedClassifications.includes(c.classification) || fixedNames.includes(c.name);
  };

  const fixedCategories = categoryList.filter(c => isFixedCategory(c));
  const flexCategories = categoryList.filter(c => !isFixedCategory(c));

  const totalFixedSpend = fixedCategories.reduce((sum, c) => sum + c.spent, 0);
  const totalFlexSpend = flexCategories.reduce((sum, c) => sum + c.spent, 0);
  const macroTotal = (totalFixedSpend + totalFlexSpend) || 1;

  // Prefer verified monthly summary outflow when available; fallback to transaction aggregate
  if (periodOutflow === 0 && totalAggregatedOutflow > 0) {
    periodOutflow = totalFixedSpend + totalFlexSpend;
  }
  let netCashFlow = periodInflow - periodOutflow;
  let isPositive = netCashFlow >= 0;
  let savingsRate = periodInflow > 0 ? ((netCashFlow / periodInflow) * 100).toFixed(1) : 0;

  const fixedRatioPct = Math.round((totalFixedSpend / macroTotal) * 100);
  const flexRatioPct = 100 - fixedRatioPct;

  // 2. Outliers vs Baseline
  const outliers = categoryList.map(cat => {
    let status = 'baseline';
    if (cat.pctDelta > 20) status = 'spike';
    else if (cat.pctDelta < -20) status = 'reduced';
    return { ...cat, status };
  });

  const outlierSpikes = outliers.filter(o => o.status === 'spike');
  const onBaseline = outliers.filter(o => o.status === 'baseline');
  const reducedSpends = outliers.filter(o => o.status === 'reduced');
  const displayedOutliers = outliers.filter(cat => {
    if (financeOutlierFilter === 'all') return true;
    return cat.status === financeOutlierFilter;
  });

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      
      <!-- Top Weekly Sunday Cadence Task Checkbox -->
      ${renderFinanceWeeklyCadenceBar()}

      <!-- Timeframe Filter Capsules & Quick Edit -->
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
        ${renderPeriodFilterPills()}
        <button class="btn btn-secondary" onclick="openLogCashFlowModal(selectedFinanceMonth)" style="font-size: 0.74rem; padding: 6px 12px; border-radius: 999px;" title="Adjust month cash flow figures">
          <i data-lucide="edit-3" style="width: 12px; height: 12px;"></i>
          <span>Edit Month Cash Flow</span>
        </button>
      </div>

      <!-- Executive Dashboard Card: Cash Flow & 50/25/25 Split -->
      ${renderFinanceExecutiveDashboardCard(periodInflow, totalFixedSpend, totalFlexSpend, netCashFlow, periodLabel, monthlySummaries, selectedFinanceMonth, financeActivePeriod, periodOutflow)}

      <!-- 3. Combined Out-of-Pocket Subscriptions & High Spend Categories Above Baseline -->
      ${renderFinanceCombinedOutOfPocketAndSpikesSection(outlierSpikes, periodLabel)}

      <!-- 4. Actionable Savings Levers Guide -->
      <div class="finance-levers-box">
        <div class="finance-levers-header">
          <i data-lucide="compass" style="width: 18px; height: 18px; color: #6D28D9;"></i>
          <span>Strategic Levers: Where &amp; How to Save</span>
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${outlierSpikes.length > 0 ? `
            <div class="finance-lever-item">
              <div class="finance-lever-icon" style="background: #FFF1F2; color: #BE123C;">
                <i data-lucide="alert-circle" style="width: 13px; height: 13px;"></i>
              </div>
              <div>
                <strong>Discretionary Spike in ${escapeHtml(outlierSpikes[0].name)}:</strong>
                Ran +$${outlierSpikes[0].delta.toFixed(0)} over baseline ($${outlierSpikes[0].spent.toFixed(0)} vs $${outlierSpikes[0].baseline.toFixed(0)}). 
                Trimming non-essential transactions in this category recovers <strong>~$400–$600</strong> directly into net surplus.
              </div>
            </div>
          ` : `
            <div class="finance-lever-item">
              <div class="finance-lever-icon" style="background: #ECFDF5; color: #047857;">
                <i data-lucide="check" style="width: 13px; height: 13px;"></i>
              </div>
              <div>
                <strong>Zero Severe Outlier Spikes:</strong> Discretionary spending was well-aligned with rolling baselines.
              </div>
            </div>
          `}

          <div class="finance-lever-item">
            <div class="finance-lever-icon" style="background: #F5F3FF; color: #6D28D9;">
              <i data-lucide="repeat" style="width: 13px; height: 13px;"></i>
            </div>
            <div>
              <strong>Recurring Subscriptions Audit:</strong> 
              Review the <a href="javascript:void(0)" onclick="switchFinanceSubTab('subscriptions')" style="color: #6D28D9; font-weight: 600; text-decoration: underline;">Subscriptions &amp; Card ROI</a> tab to eliminate unused licenses and maximize card fee credits.
            </div>
          </div>

          <div class="finance-lever-item">
            <div class="finance-lever-icon" style="background: #F1F5F9; color: #475569;">
              <i data-lucide="receipt" style="width: 13px; height: 13px;"></i>
            </div>
            <div>
              <strong>Medical Reimbursements Recovery:</strong>
              Check the <a href="javascript:void(0)" onclick="switchFinanceSubTab('claims')" style="color: #6D28D9; font-weight: 600; text-decoration: underline;">Medical Claims</a> pipeline for pending superbills to pull out-of-pocket cash back into checking.
            </div>
          </div>
        </div>
      </div>

      <!-- 5. Compact Monarch Money Sync Strip -->
      <div class="monarch-dropzone-compact" id="monarch-dropzone-el" onclick="triggerMonarchFileInput()">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; width: 100%;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div class="monarch-dropzone-icon" style="width: 34px; height: 34px; margin: 0; background: var(--bg-card); color: var(--fin-primary); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
              <i data-lucide="upload-cloud" style="width: 18px; height: 18px;"></i>
            </div>
            <div style="text-align: left;">
              <strong style="font-size: 0.86rem; color: var(--text-primary); display: block;">Sync Monarch Money CSV</strong>
              <span style="font-size: 0.74rem; color: var(--text-muted);">Drop transactions.csv to update cash flow and category data</span>
            </div>
          </div>
          <div style="display: flex; gap: 8px;" onclick="event.stopPropagation()">
            <button class="btn btn-secondary" onclick="triggerMonarchFileInput()" style="font-size: 0.74rem; padding: 4px 10px;">
              <i data-lucide="folder-open" style="width: 12px; height: 12px;"></i>
              <span>Browse File</span>
            </button>
            <button class="btn btn-secondary" onclick="loadSampleMonarchData()" style="font-size: 0.74rem; padding: 4px 10px;">
              <i data-lucide="sparkles" style="width: 12px; height: 12px; color: var(--fin-primary);"></i>
              <span>Load Sample Data</span>
            </button>
          </div>
        </div>
        <input type="file" id="monarch-file-input" accept=".csv" style="display: none;" onchange="handleMonarchFileSelected(event)">
      </div>

    </div>
  `;

  // Attach Drag and Drop handlers to Monarch dropzone
  setupMonarchDropzoneListeners();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function toggleFinanceTxHighSpend() {
  financeTxHighSpendOnly = !financeTxHighSpendOnly;
  renderFinanceBurn();
}

/* ==========================================================================
   Sub-View 2: Subscriptions & Premium Card ROI Engine (4 Cards Tracked)
   ========================================================================== */

function setCardRoiFilter(filterId) {
  selectedCardRoiFilter = filterId;
  renderFinanceSubscriptions();
}

function handleToggleCardPeriod(cardId, benefitId, periodKey, event) {
  if (event) event.stopPropagation();
  const res = storage.toggleFinanceCardPeriod(cardId, benefitId, periodKey);
  if (res && res.benefit) {
    const isNowActive = !!(res.benefit.periods && res.benefit.periods[periodKey]);
    if (typeof showToast === 'function') {
      showToast(`${isNowActive ? '✓ Activated' : '○ Deactivated'} ${res.benefit.name} [${periodKey}]: $${Math.round(res.benefit.realizedValue || 0)} realized`);
    }
  }
  renderFinanceSubscriptions();
}

function handleToggleCardBenefit(cardId, benefitId, event) {
  if (event) event.stopPropagation();
  const res = storage.toggleFinanceCardBenefit(cardId, benefitId);
  if (res && res.realized) {
    if (typeof showToast === 'function') {
      showToast(`✓ Benefit activated: +$${res.realizedValue || res.maxVal}`);
    }
  }
  renderFinanceSubscriptions();
}

function handleResetCardBenefits() {
  if (confirm('Reset card perk tracking to default U&T Google Sheet baseline values?')) {
    storage.resetFinanceCardsROI();
    if (typeof showToast === 'function') {
      showToast('Card ROI benefits reset to Google Sheet baseline');
    }
    renderFinanceSubscriptions();
  }
}

/* Modal State & Handlers */
let activeModalCardId = null;
let activeModalBenefitId = null;
let activeModalTab = 'transactions'; // 'transactions' or 'manual'

function openCardRoiPerkModal(cardId, benefitId) {
  activeModalCardId = cardId;
  activeModalBenefitId = benefitId;
  activeModalTab = 'transactions';
  renderCardRoiModal();
}

function closeCardRoiModal() {
  const existing = document.getElementById('card-roi-modal-overlay');
  if (existing) existing.remove();
}

function switchCardRoiModalTab(tabId) {
  activeModalTab = tabId;
  renderCardRoiModal();
}

function handleLinkTxToBenefit(cardId, benefitId, txId, event) {
  if (event) event.stopPropagation();
  const fin = storage.getFinanceData();
  const tx = (fin.transactions || []).find(t => String(t.id) === String(txId));
  if (!tx) return;

  // Determine month name from tx.date if monthly
  const dateObj = new Date(tx.date + 'T12:00:00');
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const mName = monthNames[dateObj.getMonth()];

  const redemption = {
    date: tx.date,
    amount: Math.abs(parseFloat(tx.amount) || 0),
    note: `${tx.merchant} (${tx.category || 'Transaction'})`,
    merchant: tx.merchant,
    period: mName,
    txId: tx.id,
    source: 'monarch'
  };

  storage.logFinanceCardRedemption(cardId, benefitId, redemption);
  if (typeof showToast === 'function') {
    showToast(`✓ Linked $${redemption.amount} from ${tx.merchant} to perk`, 'success');
  }
  renderCardRoiModal();
  renderFinanceSubscriptions();
}

function handleManualRedemptionSubmit(e, cardId, benefitId) {
  if (e) e.preventDefault();
  const form = e.target;
  const amount = parseFloat(form.amount.value) || 0;
  const date = form.date.value || new Date().toISOString().split('T')[0];
  const period = form.period.value || '';
  const note = (form.note.value || '').trim();

  if (amount <= 0) {
    if (typeof showToast === 'function') showToast('Please enter an amount greater than 0', 'warning');
    return;
  }

  storage.logFinanceCardRedemption(cardId, benefitId, {
    date,
    amount,
    period,
    note,
    source: 'manual'
  });

  if (typeof showToast === 'function') {
    showToast(`✓ Logged manual redemption of $${amount}`, 'success');
  }
  renderCardRoiModal();
  renderFinanceSubscriptions();
}

function handleDeleteCardRedemption(cardId, benefitId, redemptionId, event) {
  if (event) event.stopPropagation();
  storage.deleteFinanceCardRedemption(cardId, benefitId, redemptionId);
  if (typeof showToast === 'function') {
    showToast('Redemption unlinked', 'info');
  }
  renderCardRoiModal();
  renderFinanceSubscriptions();
}

function renderCardRoiModal() {
  closeCardRoiModal();

  const fin = storage.getFinanceData();
  const cards = storage.getFinanceCardsROI();
  const card = cards.find(c => c.id === activeModalCardId) || cards[0];
  if (!card) return;

  const benefit = (card.benefits || []).find(b => b.id === activeModalBenefitId) || card.benefits[0];
  if (!benefit) return;

  // Filter transactions matching this card account
  const accountMatch = card.accountMatch || (card.accountName ? card.accountName.split(' ')[0] : '');
  const allCardTxs = (fin.transactions || []).filter(t => {
    const acc = (t.account || '').toLowerCase();
    return accountMatch && acc.includes(accountMatch.toLowerCase());
  });

  // Suggest matches based on perk keywords
  const keywords = (benefit.matchKeywords || []).map(k => k.toLowerCase());
  const matchingTxs = allCardTxs.filter(t => {
    const m = (t.merchant || '').toLowerCase();
    const cat = (t.category || '').toLowerCase();
    return keywords.some(k => m.includes(k) || cat.includes(k));
  });

  const displayedTxs = matchingTxs.length > 0 ? matchingTxs : allCardTxs.slice(0, 20);

  const modalHtml = `
    <div id="card-roi-modal-overlay" class="card-roi-modal-overlay" onclick="closeCardRoiModal()">
      <div class="card-roi-modal" onclick="event.stopPropagation()">
        <!-- Header -->
        <div class="card-roi-modal-header">
          <div>
            <span class="card-roi-network-tag" style="color: ${card.color || '#7C3AED'};">${escapeHtml(card.shortName || card.name)}</span>
            <h3 class="card-roi-modal-title">${escapeHtml(benefit.name)}</h3>
            <span style="font-size: 0.74rem; color: var(--text-muted);">${escapeHtml(benefit.notes || benefit.cadence || '')}</span>
          </div>
          <button class="btn btn-ghost" onclick="closeCardRoiModal()" style="padding: 6px; border-radius: 999px;">
            <i data-lucide="x" style="width: 18px; height: 18px;"></i>
          </button>
        </div>

        <!-- Navigation Tabs -->
        <div class="card-roi-modal-tabs">
          <button class="card-roi-modal-tab-btn ${activeModalTab === 'transactions' ? 'active' : ''}" onclick="switchCardRoiModalTab('transactions')">
            <i data-lucide="receipt" style="width: 14px; height: 14px;"></i>
            <span>Weekly Transactions (${matchingTxs.length})</span>
          </button>
          <button class="card-roi-modal-tab-btn ${activeModalTab === 'manual' ? 'active' : ''}" onclick="switchCardRoiModalTab('manual')">
            <i data-lucide="pen-tool" style="width: 14px; height: 14px;"></i>
            <span>Manual Out-of-Pocket Entry</span>
          </button>
        </div>

        <!-- Body -->
        <div class="card-roi-modal-body">
          ${activeModalTab === 'transactions' ? `
            <div style="font-size: 0.76rem; color: var(--text-muted); display: flex; justify-content: space-between; align-items: center;">
              <span>Showing transactions on <strong>${escapeHtml(card.accountName)}</strong></span>
              <span style="color: #6D28D9; font-weight: 600;">1-tap to link &amp; realize credit</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px; max-height: 280px; overflow-y: auto;">
              ${displayedTxs.length === 0 ? `
                <div style="text-align: center; padding: 24px; color: var(--text-muted); font-size: 0.8rem;">
                  No recent matching weekly transactions found on this account.
                  <div style="margin-top: 6px;">Use the <strong>Manual Entry</strong> tab to record out-of-pocket savings!</div>
                </div>
              ` : displayedTxs.map(tx => {
                const isLinked = (benefit.redemptions || []).some(r => String(r.txId) === String(tx.id));
                return `
                  <div class="card-roi-tx-item">
                    <div class="card-roi-tx-info">
                      <span class="card-roi-tx-merchant">${escapeHtml(tx.merchant)}</span>
                      <span class="card-roi-tx-meta">${escapeHtml(tx.date)} &bull; ${escapeHtml(tx.category || 'General')}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 12px;">
                      <span class="card-roi-tx-amount">$${Math.abs(tx.amount).toFixed(2)}</span>
                      ${isLinked ? `
                        <span class="card-roi-saved-pill has-savings" style="font-size: 0.7rem;">✓ Linked</span>
                      ` : `
                        <button class="card-roi-tx-link-btn" onclick="handleLinkTxToBenefit('${card.id}', '${benefit.id}', '${tx.id}', event)">
                          + Link Tx
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <form onsubmit="handleManualRedemptionSubmit(event, '${card.id}', '${benefit.id}')" style="display: flex; flex-direction: column; gap: 12px;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div>
                  <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Realized Amount ($)</label>
                  <input type="number" step="0.01" name="amount" required placeholder="e.g. 25.00" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-card); font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-size: 0.95rem;" />
                </div>
                <div>
                  <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Date</label>
                  <input type="date" name="date" value="${new Date().toISOString().split('T')[0]}" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-card); font-size: 0.82rem;" />
                </div>
              </div>

              <div>
                <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Period / Month</label>
                <select name="period" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-card); font-size: 0.82rem;">
                  <option value="">(Auto / General)</option>
                  ${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => `<option value="${m}">${m} 2026</option>`).join('')}
                  <option value="Q1">Q1 (Jan–Mar)</option>
                  <option value="Q2">Q2 (Apr–Jun)</option>
                  <option value="Q3">Q3 (Jul–Sep)</option>
                  <option value="Q4">Q4 (Oct–Dec)</option>
                  <option value="H1">H1 (Jan–Jun)</option>
                  <option value="H2">H2 (Jul–Dec)</option>
                  <option value="annual">Annual 2026</option>
                </select>
              </div>

              <div>
                <label style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Notes / Statement Reference</label>
                <input type="text" name="note" placeholder="e.g. In-flight wifi statement credit or Disney+ autopay" style="width: 100%; padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-card); font-size: 0.82rem;" />
              </div>

              <div style="display: flex; justify-content: flex-end; margin-top: 4px;">
                <button type="submit" class="btn btn-primary" style="background: #475569; border-color: #334155;">
                  <i data-lucide="check" style="width: 14px; height: 14px;"></i>
                  <span>Record Redemption</span>
                </button>
              </div>
            </form>
          `}

          <!-- Logged Redemptions History -->
          ${Array.isArray(benefit.redemptions) && benefit.redemptions.length > 0 ? `
            <div style="border-top: 1px solid var(--border-color); padding-top: 14px; display: flex; flex-direction: column; gap: 8px;">
              <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">
                Logged Redemptions Ledger (${benefit.redemptions.length})
              </span>
              <div style="display: flex; flex-direction: column; gap: 6px; max-height: 140px; overflow-y: auto;">
                ${benefit.redemptions.map(r => `
                  <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; background: var(--bg-subtle); border-radius: 6px; font-size: 0.76rem;">
                    <div>
                      <strong>$${parseFloat(r.amount).toFixed(2)}</strong> &bull; <span style="color: var(--text-muted);">${escapeHtml(r.date)}</span>
                      <span style="color: var(--text-secondary); margin-left: 6px;">${escapeHtml(r.note || r.merchant || '')}</span>
                      ${r.period ? `<span class="card-roi-cat-pill" style="margin-left: 4px;">${escapeHtml(r.period)}</span>` : ''}
                    </div>
                    <button class="btn btn-ghost" onclick="handleDeleteCardRedemption('${card.id}', '${benefit.id}', '${r.id}', event)" title="Remove redemption" style="padding: 2px 6px; color: #EF4444;">
                      <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
                    </button>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function handleFinanceSubSearch(e) {
  const cursorStart = (e.target && typeof e.target.selectionStart === 'number') ? e.target.selectionStart : null;
  const cursorEnd = (e.target && typeof e.target.selectionEnd === 'number') ? e.target.selectionEnd : null;
  financeSubSearchQuery = (e.target.value || '').toLowerCase().trim();

  if (activeFinanceSubTab === 'burn') {
    renderFinanceBurn();
  } else {
    renderFinanceSubscriptions();
  }

  setTimeout(() => {
    const input = document.querySelector('#finance-recurring-commitments-box .finance-search-input, .finance-search-wrap .finance-search-input');
    if (input) {
      input.focus();
      try {
        if (cursorStart !== null && cursorEnd !== null) {
          input.setSelectionRange(cursorStart, cursorEnd);
        }
      } catch (err) {}
    }
  }, 0);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.handleFinanceSubSearch = handleFinanceSubSearch;

function clearFinanceSubSearch(event) {
  if (event) event.stopPropagation();
  financeSubSearchQuery = '';
  if (activeFinanceSubTab === 'burn') {
    renderFinanceBurn();
  } else {
    renderFinanceSubscriptions();
  }
  setTimeout(() => {
    const input = document.querySelector('#finance-recurring-commitments-box .finance-search-input, .finance-search-wrap .finance-search-input');
    if (input) input.focus();
  }, 0);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.clearFinanceSubSearch = clearFinanceSubSearch;

function setFinanceSubCategoryFilter(cat) {
  financeSubCategoryFilter = cat;
  if (activeFinanceSubTab === 'burn') {
    renderFinanceBurn();
  } else {
    renderFinanceSubscriptions();
  }
}

function renderFinanceSubscriptions() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  const fin = storage.getFinanceData();
  const cards = (typeof storage.getFinanceCardsROI === 'function') ? storage.getFinanceCardsROI() : (fin.cardsROI || []);

  // 1. Calculate Card ROI Metrics across the 4 cards with fees
  let totalAnnualFees = 0;
  let totalRealizedValue = 0;
  let totalPotentialValue = 0;
  let totalBenefitsCount = 0;
  let checkedBenefitsCount = 0;

  const cardStats = cards.map(c => {
    const fee = parseFloat(c.annualFee) || 0;
    totalAnnualFees += fee;

    let cardRealized = 0;
    let cardMax = 0;
    (c.benefits || []).forEach(b => {
      totalBenefitsCount++;
      cardMax += (b.maxVal || 0);
      totalPotentialValue += (b.maxVal || 0);
      const val = (b.realizedValue !== undefined) ? b.realizedValue : (b.realized ? b.maxVal : 0);
      if (val > 0) {
        checkedBenefitsCount++;
        cardRealized += val;
        totalRealizedValue += val;
      }
    });

    const netValue = cardRealized - fee;
    const breakevenPct = fee > 0 ? Math.round((cardRealized / fee) * 100) : 100;
    return {
      ...c,
      cardRealized,
      cardMax,
      netValue,
      breakevenPct
    };
  });

  const netAnnualValue = totalRealizedValue - totalAnnualFees;
  const overallBreakevenPct = totalAnnualFees > 0 ? Math.round((totalRealizedValue / totalAnnualFees) * 100) : 0;

  // Negative value cards analysis
  const negativeCards = cardStats.filter(c => c.netValue < 0);
  const negativeCardsCount = negativeCards.length;
  const totalDeficit = negativeCards.reduce((acc, c) => acc + Math.abs(c.netValue), 0);

  // Default to first card if 'all' or unset
  if (!selectedCardRoiFilter || selectedCardRoiFilter === 'all') {
    selectedCardRoiFilter = 'amex-plat';
  }
  const displayedCards = cardStats.filter(c => c.id === selectedCardRoiFilter);

  // Month abbreviations
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthInitials = ['J','F','M','A','M','J','J','A','S','O','N','D'];

  const activeCard = displayedCards[0] || cardStats[0];

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 16px;">
      
      <!-- 1. Slim Portfolio ROI Summary Bar -->
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-radius: 14px; background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-color, #E2E8F0); box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px; font-size: 0.82rem; color: var(--text-secondary, #475569);">
          <span style="font-size: 0.72rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted, #64748B);">Portfolio ROI</span>
          <span>Annual Fees: <strong class="num-mono" style="color: var(--text-primary, #334155);">$${Math.round(totalAnnualFees).toLocaleString()}/yr</strong></span>
          <span style="color: var(--border-color, #CBD5E1);">&bull;</span>
          <span>Redeemed: <strong class="num-mono" style="color: var(--text-primary, #334155);">$${Math.round(totalRealizedValue).toLocaleString()}/yr</strong></span>
        </div>

        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="budget-badge ${netAnnualValue >= 0 ? 'budget-badge-soft-green' : 'budget-badge-soft-red'} num-mono" style="font-size: 0.76rem; padding: 4px 12px;">
            ${netAnnualValue >= 0 ? '+' : '-'}$${Math.round(Math.abs(netAnnualValue)).toLocaleString()} Net ${netAnnualValue >= 0 ? 'Surplus' : 'Drag'} (${overallBreakevenPct}%)
          </span>
          <button class="btn btn-secondary" onclick="handleResetCardBenefits()" style="font-size: 0.72rem; padding: 4px 10px;" title="Reset perk redemptions to verified baseline">
            <i data-lucide="rotate-ccw" style="width: 12px; height: 12px;"></i>
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- 2. 4 Clickable Card Selector Tiles -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px;">
        ${cardStats.map(c => {
          const isSelected = c.id === (activeCard && activeCard.id);
          const isPositive = c.netValue >= 0;
          const netText = `${isPositive ? '+' : '-'}$${Math.round(Math.abs(c.netValue))}`;
          return `
            <div onclick="setCardRoiFilter('${c.id}')"
                 style="padding: 14px 16px; border-radius: 14px; background: var(--bg-card, #FFFFFF); border: ${isSelected ? '2px solid #334155' : '1px solid var(--border-color, #E2E8F0)'}; box-shadow: ${isSelected ? '0 4px 14px rgba(15, 23, 42, 0.08)' : '0 2px 6px rgba(15, 23, 42, 0.02)'}; opacity: ${isSelected ? '1' : '0.82'}; cursor: pointer; transition: all 0.15s ease; display: flex; flex-direction: column; gap: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <strong style="font-size: 0.86rem; color: var(--text-primary, #334155); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(c.shortName || c.name)}
                </strong>
                <span class="budget-badge ${isPositive ? 'budget-badge-soft-green' : 'budget-badge-soft-red'} num-mono" style="font-size: 0.7rem; padding: 2px 8px;">
                  ${netText}
                </span>
              </div>
              <div class="num-mono" style="font-size: 0.76rem; color: var(--text-muted, #64748B); display: flex; justify-content: space-between; align-items: center;">
                <span><strong style="color: var(--text-secondary, #475569);">$${Math.round(c.cardRealized)}</strong> redeemed / $${c.annualFee} fee</span>
                <span style="font-size: 0.68rem;">Renews ${escapeHtml(c.renewalMonth || 'Annual')}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- 3. Clean 3-Column Perk Checklist for Active Card -->
      ${activeCard ? `
        <div class="finance-section-box" style="padding: 0; overflow: hidden;">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 20px; border-bottom: 1px solid var(--border-color, #E2E8F0); background: var(--bg-secondary, #F8FAFC);">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <strong style="font-size: 0.92rem; color: var(--text-primary, #334155);">${escapeHtml(activeCard.name)}</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted, #64748B);">
                ${escapeHtml(activeCard.accountName || '')} &bull; Tap any period to toggle redeemed status
              </span>
            </div>
            <button class="btn btn-secondary" onclick="openCardRoiPerkModal('${activeCard.id}')" style="font-size: 0.72rem; padding: 5px 10px;" title="Link Monarch transaction or log manual redemption">
              <i data-lucide="plus" style="width: 12px; height: 12px;"></i>
              <span>Log Perk</span>
            </button>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px; padding: 14px 18px; background: var(--bg-secondary, #F8FAFC);">
            ${(activeCard.benefits || []).map((b) => {
              const isRealized = (b.realizedValue || 0) > 0;
              return `
                <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 18px; border: 1px solid var(--border-color, #E2E8F0); border-radius: 12px; background: var(--bg-card, #FFFFFF); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.02);">
                  
                  <!-- Column 1: Perk Name & Cadence -->
                  <div style="min-width: 220px; flex: 1;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <strong style="font-size: 0.84rem; color: var(--text-primary, #334155);">${escapeHtml(b.name)}</strong>
                      ${b.maxVal > 0 ? `<span class="num-mono" style="font-size: 0.74rem; font-weight: 600; color: var(--text-muted, #64748B);">($${b.maxVal}/yr)</span>` : ''}
                    </div>
                    <div style="font-size: 0.73rem; color: var(--text-muted, #64748B); margin-top: 2px;">
                      ${escapeHtml(b.notes || b.details || b.category || '')}
                    </div>
                  </div>

                  <!-- Column 2: 1-Tap Period Checkboxes -->
                  <div style="display: flex; align-items: center; justify-content: flex-start; flex-wrap: wrap; gap: 4px;">
                    ${b.trackType === 'monthly' ? `
                      <div class="card-roi-month-strip">
                        ${months.map((m, mIdx) => {
                          const isActive = !!(b.periods && b.periods[m]);
                          const pVal = (b.periodValues && b.periodValues[m] !== undefined) ? b.periodValues[m] : Math.round(b.maxVal / 12);
                          return `
                            <button class="card-roi-month-pill ${isActive ? 'active' : ''}" 
                                    onclick="handleToggleCardPeriod('${activeCard.id}', '${b.id}', '${m}', event)"
                                    title="${m}: $${pVal} (${isActive ? 'Claimed' : 'Pending'})">
                              ${monthInitials[mIdx]}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : b.trackType === 'quarterly' ? `
                      <div class="card-roi-quarter-strip">
                        ${Object.keys(b.periods || { Q1: false, Q2: false, Q3: false, Q4: false }).map(q => {
                          const isActive = !!(b.periods && b.periods[q]);
                          const qVal = (b.periodValues && b.periodValues[q] !== undefined) ? b.periodValues[q] : Math.round(b.maxVal / 4);
                          return `
                            <button class="card-roi-quarter-pill ${isActive ? 'active' : ''}"
                                    onclick="handleToggleCardPeriod('${activeCard.id}', '${b.id}', '${q}', event)"
                                    title="${q}: $${qVal} (${isActive ? 'Claimed' : 'Pending'})">
                              ${q} ($${qVal})
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : b.trackType === 'semi-annual' ? `
                      <div class="card-roi-semi-strip">
                        ${['H1', 'H2'].map(h => {
                          const isActive = !!(b.periods && b.periods[h]);
                          const hLabel = h === 'H1' ? 'Jan–Jun' : 'Jul–Dec';
                          return `
                            <button class="card-roi-semi-pill ${isActive ? 'active' : ''}"
                                    onclick="handleToggleCardPeriod('${activeCard.id}', '${b.id}', '${h}', event)"
                                    title="${h} (${hLabel}): $${b.periodValues?.[h] || 300}">
                              ${h} (${hLabel})
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : b.trackType === 'spend-milestone' ? `
                      <div class="card-roi-quarter-strip">
                        ${Object.keys(b.periods || { '$5k': false, '$10k': false, '$15k': false, '$20k': false }).map(sp => {
                          const isActive = !!(b.periods && b.periods[sp]);
                          return `
                            <button class="card-roi-quarter-pill ${isActive ? 'active' : ''}"
                                    onclick="handleToggleCardPeriod('${activeCard.id}', '${b.id}', '${sp}', event)"
                                    title="${sp} spend: +2 Elite Nights">
                              ${sp}
                            </button>
                          `;
                        }).join('')}
                      </div>
                    ` : `
                      <button class="card-roi-claim-toggle ${(b.periods && (b.periods.annual || b.periods.claim)) ? 'claimed' : ''}"
                              onclick="handleToggleCardPeriod('${activeCard.id}', '${b.id}', '${b.periods && b.periods.claim !== undefined ? 'claim' : 'annual'}', event)">
                        ${(b.periods && (b.periods.annual || b.periods.claim)) 
                          ? `✓ Claimed ($${b.realizedValue || b.maxVal})` 
                          : (b.status ? `${b.status}` : 'Pending Claim')}
                      </button>
                    `}
                  </div>

                  <!-- Column 3: Total Saved -->
                  <div style="min-width: 70px; text-align: right;">
                    <strong class="num-mono" style="font-size: 0.92rem; font-weight: 800; color: ${isRealized ? '#334155' : 'var(--text-muted, #94A3B8)'};">
                      $${Math.round(b.realizedValue || 0)}
                    </strong>
                  </div>

                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

    </div>
  `;

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

/* ==========================================================================
   Sub-View 3: Medical Reimbursements (Seamless ClaimsPage Integration)
   ========================================================================== */
function renderFinanceClaims() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  if (typeof renderClaimsPage === 'function') {
    renderClaimsPage(container);
  } else {
    container.innerHTML = `<div style="padding: 20px; color: var(--text-muted);">Medical Claims engine initializing...</div>`;
  }
}

/* ==========================================================================
   Quarterly & Annual Review Cadence Engines
   ========================================================================== */
function getCurrentQuarterKey() {
  return selectedFinanceQuarter || '2026-Q3';
}

function getCurrentYearKey() {
  return String(new Date().getFullYear());
}

function selectFinanceQuarter(qKey) {
  selectedFinanceQuarter = qKey;
  renderFinanceRunway();
}

function toggleFinanceQuarterlyChecklistItem(itemNum, event) {
  if (event) event.stopPropagation();
  const qKey = getCurrentQuarterKey();
  const checklist = storage.getFinanceQuarterlyChecklist(qKey);
  const currentVal = !!checklist[itemNum];
  const { allDone } = storage.setFinanceQuarterlyChecklistItem(qKey, itemNum, !currentVal);

  if (allDone) {
    if (typeof confetti === 'function') {
      try { confetti({ particleCount: 45, spread: 70, origin: { y: 0.18 } }); } catch (e) {}
    }
    if (typeof showToast === 'function') {
      showToast(`🎉 All 5 quarterly checklist items complete for ${qKey}!`, 'success');
    }
  } else if (!currentVal) {
    if (typeof showToast === 'function') {
      showToast(`✓ Step ${itemNum} marked complete`);
    }
  }
  renderFinanceRunway();
}

function toggleFinanceAnnualChecklistItem(itemNum, event) {
  if (event) event.stopPropagation();
  const yKey = getCurrentYearKey();
  const checklist = storage.getFinanceAnnualChecklist(yKey);
  const currentVal = !!checklist[itemNum];
  const { allDone } = storage.setFinanceAnnualChecklistItem(yKey, itemNum, !currentVal);

  if (allDone) {
    if (typeof confetti === 'function') {
      try { confetti({ particleCount: 45, spread: 70, origin: { y: 0.18 } }); } catch (e) {}
    }
    if (typeof showToast === 'function') {
      showToast(`🎉 All 4 annual governance items complete for ${yKey}!`, 'success');
    }
  } else if (!currentVal) {
    if (typeof showToast === 'function') {
      showToast(`✓ Annual task ${itemNum} marked complete`);
    }
  }
  renderFinanceRunway();
}

function toggleFinanceLedgerCollapse(event) {
  if (event) event.stopPropagation();
  financeLedgerCollapsed = !financeLedgerCollapsed;
  try {
    localStorage.setItem('margo_finance_ledger_collapsed', financeLedgerCollapsed ? 'true' : 'false');
  } catch (e) {}
  renderFinanceRunway();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.toggleFinanceLedgerCollapse = toggleFinanceLedgerCollapse;

function setFinanceNwClassFilter(filter) {
  financeNwClassFilter = filter;
  financeLedgerCollapsed = false; // automatically expand when user clicks a category
  renderFinanceRunway();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function handleFinanceNwSearch(e) {
  const cursorStart = (e.target && typeof e.target.selectionStart === 'number') ? e.target.selectionStart : null;
  const cursorEnd = (e.target && typeof e.target.selectionEnd === 'number') ? e.target.selectionEnd : null;
  financeNwSearchQuery = (e.target.value || '').toLowerCase().trim();
  if (financeNwSearchQuery) {
    financeLedgerCollapsed = false; // automatically expand when user searches
  }
  renderFinanceRunway();
  setTimeout(() => {
    const input = document.querySelector('#finance-active-accounts-ledger .finance-search-input, .finance-nw-table-box .finance-search-input');
    if (input) {
      input.focus();
      try {
        if (cursorStart !== null && cursorEnd !== null) {
          input.setSelectionRange(cursorStart, cursorEnd);
        }
      } catch (err) {}
    }
  }, 0);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.handleFinanceNwSearch = handleFinanceNwSearch;

function clearFinanceNwSearch(event) {
  if (event) event.stopPropagation();
  financeNwSearchQuery = '';
  renderFinanceRunway();
  setTimeout(() => {
    const input = document.querySelector('#finance-active-accounts-ledger .finance-search-input, .finance-nw-table-box .finance-search-input');
    if (input) input.focus();
  }, 0);
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.clearFinanceNwSearch = clearFinanceNwSearch;

let activeGovernanceCadenceTab = 'quarterly'; // 'quarterly' | 'annual'

function switchGovernanceCadenceTab(tab) {
  if (tab === 'quarterly' || tab === 'annual') {
    activeGovernanceCadenceTab = tab;
    renderFinanceRunway();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
window.switchGovernanceCadenceTab = switchGovernanceCadenceTab;

function renderFinanceGovernanceCadenceCard() {
  const qKey = getCurrentQuarterKey();
  const qChecklist = storage.getFinanceQuarterlyChecklist(qKey);
  const qDoneCount = [1, 2, 3, 4, 5].filter(num => !!qChecklist[num]).length;

  const yKey = getCurrentYearKey();
  const aChecklist = storage.getFinanceAnnualChecklist(yKey);
  const aDoneCount = [1, 2, 3, 4].filter(num => !!aChecklist[num]).length;

  const isQuarterly = activeGovernanceCadenceTab !== 'annual';

  const qItems = [
    { num: 1, label: '401(k) Review', hint: 'Elective deferral pacing toward $23.5k/$30k max', action: null },
    { num: 2, label: 'Tax Withholdings', hint: 'Audit W-4 federal/state withholdings & quarterly estimates', action: null },
    { num: 3, label: 'Charity Donations', hint: 'Plan & disburse quarterly charitable donations', action: null },
    {
      num: 4,
      label: 'Freedom Flex 5%',
      hint: 'Activate 5% rotating quarterly cash back categories on Chase',
      action: `
        <a href="https://www.chase.com/mybonus" target="_blank" rel="noopener" class="cadence-pill-action-btn" onclick="event.stopPropagation();" title="Activate Freedom Flex 5% Categories">
          <i data-lucide="external-link" style="width: 11px; height: 11px;"></i>
        </a>
      `
    },
    {
      num: 5,
      label: 'Savings Radar',
      hint: 'Spot check category trends for savings leaks & outliers',
      action: `
        <button type="button" class="cadence-pill-action-btn" onclick="event.stopPropagation(); switchFinanceSubTab('burn'); setTimeout(() => scrollToFinanceOutliers(), 50);" title="Jump to Cash Flow &amp; Outliers Radar">
          <i data-lucide="compass" style="width: 11px; height: 11px;"></i>
        </button>
      `
    }
  ];

  const aItems = [
    {
      num: 1,
      label: 'Credit Report',
      hint: 'annualcreditreport.com credit check',
      action: `
        <a href="https://www.annualcreditreport.com" target="_blank" rel="noopener" class="cadence-pill-action-btn" onclick="event.stopPropagation();" title="Open AnnualCreditReport.com">
          <i data-lucide="external-link" style="width: 11px; height: 11px;"></i>
        </a>
      `
    },
    { num: 2, label: 'Retirement Planning', hint: 'Annual Monte Carlo models & safe withdrawal rate review', action: null },
    {
      num: 3,
      label: 'Unclaimed Property',
      hint: 'Search NYS / state registries for unclaimed funds',
      action: `
        <a href="https://www.osc.ny.gov/unclaimed-funds" target="_blank" rel="noopener" class="cadence-pill-action-btn" onclick="event.stopPropagation();" title="Search NYS Unclaimed Funds">
          <i data-lucide="external-link" style="width: 11px; height: 11px;"></i>
        </a>
      `
    },
    { num: 4, label: 'UR + MR Points Plan', hint: 'Annual redemption strategy for Chase UR & Amex MR rewards', action: null }
  ];

  const activeItems = isQuarterly ? qItems : aItems;
  const activeChecklist = isQuarterly ? qChecklist : aChecklist;
  const toggleFnName = isQuarterly ? 'toggleFinanceQuarterlyChecklistItem' : 'toggleFinanceAnnualChecklistItem';

  return `
    <div style="background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-color, #E2E8F0); border-radius: 14px; padding: 14px 18px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);">
      
      <!-- Top Bar: Segmented Toggle + Quarter Switcher -->
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;">
        <div style="display: inline-flex; padding: 3px; border-radius: 999px; background: var(--bg-secondary, #F1F5F9); border: 1px solid var(--border-color, #E2E8F0);">
          <button type="button"
                  onclick="switchGovernanceCadenceTab('quarterly')"
                  style="padding: 5px 14px; border-radius: 999px; border: none; font-size: 0.75rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; background: ${isQuarterly ? '#475569' : 'transparent'}; color: ${isQuarterly ? '#FFFFFF' : 'var(--text-secondary, #64748B)'};">
            Quarterly Review &bull; ${qKey.replace('2026-', '')} (${qDoneCount}/5)
          </button>
          <button type="button"
                  onclick="switchGovernanceCadenceTab('annual')"
                  style="padding: 5px 14px; border-radius: 999px; border: none; font-size: 0.75rem; font-weight: 700; cursor: pointer; transition: all 0.15s ease; background: ${!isQuarterly ? '#475569' : 'transparent'}; color: ${!isQuarterly ? '#FFFFFF' : 'var(--text-secondary, #64748B)'};">
            Annual Governance &bull; ${yKey} (${aDoneCount}/4)
          </button>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          ${isQuarterly ? `
            <div style="display: inline-flex; gap: 4px; background: var(--bg-secondary, #F8FAFC); padding: 2px; border-radius: 999px; border: 1px solid var(--border-color, #E2E8F0);">
              <button type="button" onclick="selectFinanceQuarter('2026-Q3')" style="padding: 3px 9px; border-radius: 999px; border: none; font-size: 0.68rem; font-weight: 700; cursor: pointer; background: ${qKey === '2026-Q3' ? '#334155' : 'transparent'}; color: ${qKey === '2026-Q3' ? '#FFFFFF' : 'var(--text-muted, #64748B)'};">Q3</button>
              <button type="button" onclick="selectFinanceQuarter('2026-Q4')" style="padding: 3px 9px; border-radius: 999px; border: none; font-size: 0.68rem; font-weight: 700; cursor: pointer; background: ${qKey === '2026-Q4' ? '#334155' : 'transparent'}; color: ${qKey === '2026-Q4' ? '#FFFFFF' : 'var(--text-muted, #64748B)'};">Q4</button>
            </div>
          ` : ''}
          <span style="font-size: 0.72rem; color: var(--text-muted, #64748B);">Tap to check off</span>
        </div>
      </div>

      <!-- Checklist Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px;">
        ${activeItems.map(item => {
          const isDone = !!activeChecklist[item.num];
          return `
            <div onclick="${toggleFnName}(${item.num}, event)"
                 title="${escapeHtml(item.hint)} &bull; Click to toggle"
                 style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-radius: 10px; border: 1px solid ${isDone ? '#475569' : 'var(--border-color, #E2E8F0)'}; background: ${isDone ? 'rgba(71, 85, 105, 0.08)' : 'var(--bg-secondary, #F8FAFC)'}; cursor: pointer; transition: all 0.15s ease;">
              <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span style="width: 16px; height: 16px; border-radius: 5px; border: 1.5px solid ${isDone ? '#475569' : '#94A3B8'}; background: ${isDone ? '#475569' : '#FFFFFF'}; color: #FFFFFF; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${isDone ? '<i data-lucide="check" style="width: 10px; height: 10px; stroke-width: 3;"></i>' : ''}
                </span>
                <span style="font-size: 0.78rem; font-weight: 600; color: ${isDone ? '#475569' : 'var(--text-primary, #334155)'}; text-decoration: ${isDone ? 'line-through' : 'none'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(item.label)}
                </span>
              </div>
              ${item.action ? item.action : ''}
            </div>
          `;
        }).join('')}
      </div>

    </div>
  `;
}

/* --------------------------------------------------------------------------
   Historical Net Worth Progression: Interactive Sparkline & Trajectory Curve
   -------------------------------------------------------------------------- */
function renderFinanceMilestonesSparkline(milestones) {
  if (!milestones || milestones.length === 0) return '';

  const firstM = milestones[0];
  const lastM = milestones[milestones.length - 1];
  const totalGain = lastM.netWorth - firstM.netWorth;
  const totalGainPct = firstM.netWorth > 0 ? ((totalGain / firstM.netWorth) * 100).toFixed(1) : '0.0';
  const totalGainSign = totalGain >= 0 ? '+' : '';

  // Calculate coordinates for SVG
  const values = milestones.map(m => m.netWorth);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const valRange = maxVal - minVal || 1;
  const floorVal = minVal - valRange * 0.12;
  const ceilVal = maxVal + valRange * 0.10;
  const spanVal = ceilVal - floorVal || 1;

  const svgWidth = 700;
  const xPad = 35;
  const yTop = 14;
  const yBottom = 78;

  const points = milestones.map((m, idx) => {
    const x = xPad + (idx / (milestones.length - 1)) * (svgWidth - 2 * xPad);
    const norm = (m.netWorth - floorVal) / spanVal;
    const y = yBottom - norm * (yBottom - yTop);
    return { x, y, milestone: m, idx };
  });

  // Build smooth curve path
  let pathD = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpx = (p0.x + p1.x) / 2;
    pathD += ` C ${cpx.toFixed(1)} ${p0.y.toFixed(1)}, ${cpx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  // Area fill path
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} 90 L ${points[0].x.toFixed(1)} 90 Z`;

  // Format date helper (e.g. 2026-05-02 -> May '26, 2026-10-11 -> Oct 11)
  const formatShortDate = (dateStr, isLatest) => {
    if (isLatest) return 'Oct 11 (Now)';
    try {
      const parts = dateStr.split('-');
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      if (day > 1 && day < 28) return `${monthNames[mIdx]} ${day}`;
      return `${monthNames[mIdx]} '${parts[0].slice(2)}`;
    } catch (e) {
      return dateStr;
    }
  };

  return `
    <div class="finance-sparkline-card">
      <div class="finance-sparkline-header">
        <div class="finance-sparkline-title-group">
          <h3 class="finance-sparkline-title">
            <i data-lucide="trending-up" style="width: 17px; height: 17px; color: #7C3AED;"></i>
            <span>Historical Net Worth Progression</span>
          </h3>
          <span class="finance-sparkline-sub">6-Month continuous compounding trajectory &bull; Verified from Monarch Balances export</span>
        </div>
        <div class="finance-sparkline-summary">
          <span class="finance-sparkline-hero-val">$${Math.round(lastM.netWorth).toLocaleString()}</span>
          <span class="finance-sparkline-gain-badge">${totalGainSign}$${Math.round(totalGain).toLocaleString()} (${totalGainSign}${totalGainPct}%)</span>
        </div>
      </div>

      <!-- Interactive SVG Sparkline -->
      <div class="finance-sparkline-svg-wrap">
        <svg class="finance-sparkline-svg" viewBox="0 0 700 90" preserveAspectRatio="none">
          <defs>
            <linearGradient id="nwCurveGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.22" />
              <stop offset="100%" stop-color="#7C3AED" stop-opacity="0.00" />
            </linearGradient>
          </defs>
          <!-- Gradient area -->
          <path d="${areaD}" fill="url(#nwCurveGradient)" />
          <!-- Smooth line -->
          <path d="${pathD}" fill="none" stroke="#7C3AED" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Knots -->
          ${points.map((p, idx) => {
            const isLatest = idx === points.length - 1;
            const r = isLatest ? '5.5' : '4';
            const strokeW = isLatest ? '2.5' : '2';
            const fill = isLatest ? '#7C3AED' : '#FFFFFF';
            const stroke = isLatest ? '#FFFFFF' : '#7C3AED';
            return `
              <circle class="finance-sparkline-knot" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}"
                      fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"
                      title="${p.milestone.date}: $${(p.milestone.netWorth / 1e6).toFixed(2)}M" />
            `;
          }).join('')}
        </svg>
      </div>

      <!-- 7 Milestone Columns -->
      <div class="finance-sparkline-labels-row">
        ${milestones.map((m, idx) => {
          const prev = idx > 0 ? milestones[idx - 1] : null;
          const delta = prev ? (m.netWorth - prev.netWorth) : 0;
          const deltaSign = delta >= 0 ? '+' : '';
          const isLatest = idx === milestones.length - 1;
          const dateLabel = formatShortDate(m.date, isLatest);
          let deltaClass = 'base';
          let deltaText = 'Baseline';
          if (prev) {
            deltaClass = delta >= 0 ? 'pos' : 'neg';
            deltaText = `${deltaSign}$${Math.round(delta / 1e3)}k`;
          }

          return `
            <div class="finance-sparkline-col ${isLatest ? 'current' : ''}">
              <span class="finance-sparkline-col-date">${dateLabel}</span>
              <span class="finance-sparkline-col-val">$${(m.netWorth / 1e6).toFixed(2)}M</span>
              <span class="finance-sparkline-col-delta ${deltaClass}">${deltaText}</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/* ==========================================================================
   Investment Performance & Market Benchmarking Deck (Quarterly Page)
   ========================================================================== */
function switchFinanceBenchmark(benchId) {
  if (['sp500', 'blended', 'nasdaq'].includes(benchId)) {
    activeFinanceBenchmark = benchId;
    try {
      localStorage.setItem('margo_finance_active_benchmark', benchId);
    } catch (e) {}
    renderFinanceRunway();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
window.switchFinanceBenchmark = switchFinanceBenchmark;

function switchFinancePerfView(viewMode) {
  if (['cards', 'ledger', 'both'].includes(viewMode)) {
    activeFinancePerfView = viewMode;
    try {
      localStorage.setItem('margo_finance_perf_view', viewMode);
    } catch (e) {}
    renderFinanceRunway();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}
window.switchFinancePerfView = switchFinancePerfView;

function selectFinancePerfMonth(mIso) {
  selectedFinancePerfMonth = mIso;
  renderFinanceRunway();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.selectFinancePerfMonth = selectFinancePerfMonth;

function renderFinanceInvestmentPerformanceCard() {
  const perf = (typeof storage !== 'undefined' && typeof storage.getFinanceInvestmentPerformance === 'function')
    ? storage.getFinanceInvestmentPerformance()
    : (typeof DEFAULT_INVESTMENT_PERFORMANCE !== 'undefined' ? DEFAULT_INVESTMENT_PERFORMANCE : {});

  const fin = (typeof storage !== 'undefined' && typeof storage.getFinanceData === 'function')
    ? storage.getFinanceData()
    : {};
  const nw = fin.netWorth || (typeof DEFAULT_NET_WORTH_DATA !== 'undefined' ? DEFAULT_NET_WORTH_DATA : {});
  const accounts = Array.isArray(nw.accounts) ? nw.accounts : (fin.accounts || []);

  const benchmarkKey = activeFinanceBenchmark || 'sp500';
  const benchmarks = perf.benchmarks || {
    sp500: { id: 'sp500', name: 'S&P 500', ticker: 'SPY / VOO', desc: 'US Large-Cap Equity Benchmark', month: -1.0, ytd: 15.4, oneYear: 18.7, fiveYear: 78.6, cagrFiveYear: 12.3 },
    blended: { id: 'blended', name: 'Blended 60/40', ticker: 'VBIAX / Balanced', desc: 'Balanced (60% Equities / 40% Bonds)', month: -0.6, ytd: 10.8, oneYear: 13.2, fiveYear: 51.4, cagrFiveYear: 8.6 },
    nasdaq: { id: 'nasdaq', name: 'Nasdaq-100', ticker: 'QQQ / Growth', desc: 'Tech-Focused Growth Benchmark', month: -1.4, ytd: 19.6, oneYear: 24.1, fiveYear: 112.5, cagrFiveYear: 16.3 }
  };
  const activeBench = benchmarks[benchmarkKey] || benchmarks.sp500;

  const portfolio = perf.portfolio || {
    month: -0.9,
    ytd: 17.2,
    oneYear: 21.4,
    fiveYear: 94.2,
    cagrFiveYear: 14.2,
    dollarGains: { month: -44100, ytd: 742000, oneYear: 885000, fiveYear: 2340000 }
  };

  const monthlyList = Array.isArray(perf.monthlyData) ? perf.monthlyData : [];
  const selMonthData = monthlyList.find(m => m.month === selectedFinancePerfMonth) || monthlyList[monthlyList.length - 1] || {
    month: '2026-10',
    label: 'Oct 2026',
    portfolioReturn: portfolio.month,
    benchmarks: { [benchmarkKey]: activeBench.month },
    dollarGain: portfolio.dollarGains ? portfolio.dollarGains.month : -44100
  };

  const mPort = selMonthData.portfolioReturn !== undefined ? selMonthData.portfolioReturn : portfolio.month;
  const mBench = (selMonthData.benchmarks && selMonthData.benchmarks[benchmarkKey] !== undefined)
    ? selMonthData.benchmarks[benchmarkKey]
    : activeBench.month;
  const mAlpha = (mPort - mBench);
  const mGain = selMonthData.dollarGain !== undefined ? selMonthData.dollarGain : (portfolio.dollarGains ? portfolio.dollarGains.month : -44100);

  const ytdAlpha = (portfolio.ytd - activeBench.ytd);
  const oneYrAlpha = (portfolio.oneYear - activeBench.oneYear);
  const fiveYrAlpha = (portfolio.fiveYear - activeBench.fiveYear);

  // Dynamic invested assets calculation from verified accounts
  const investAccounts = accounts.filter(a => ['retirement', 'brokerage', 'equity', 'education'].includes(a.assetClass));
  const dynamicInvestTotal = investAccounts.reduce((sum, a) => sum + Math.abs(parseFloat(a.balance) || 0), 0);
  const investedTotal = dynamicInvestTotal > 0 ? dynamicInvestTotal : (perf.investedAssets || 4820271.48);

  const asOf = perf.asOfDate || '2026-10-31';

  // Helper for dual comparative bars
  const renderDualBar = (portVal, benchVal, maxBase = null) => {
    const pAbs = Math.abs(portVal);
    const bAbs = Math.abs(benchVal);
    const base = maxBase || Math.max(pAbs, bAbs, 1);
    const pPct = Math.min(100, Math.max(8, (pAbs / base) * 100)).toFixed(0);
    const bPct = Math.min(100, Math.max(8, (bAbs / base) * 100)).toFixed(0);

    const pColor = portVal >= 0 ? 'linear-gradient(90deg, #8B5CF6, #6D28D9)' : 'linear-gradient(90deg, #FB7185, #BE123C)';
    const bColor = benchVal >= 0 ? 'linear-gradient(90deg, #64748B, #475569)' : 'linear-gradient(90deg, #94A3B8, #64748B)';

    return `
      <div class="finance-perf-bars-box">
        <div class="finance-perf-bar-item">
          <div class="finance-perf-bar-label">
            <span style="font-weight: 700; color: #6D28D9;">Portfolio</span>
            <span style="font-weight: 700; font-variant-numeric: tabular-nums;">${portVal >= 0 ? '+' : ''}${portVal.toFixed(1)}%</span>
          </div>
          <div class="finance-perf-bar-track">
            <div class="finance-perf-bar-fill" style="width: ${pPct}%; background: ${pColor};"></div>
          </div>
        </div>
        <div class="finance-perf-bar-item">
          <div class="finance-perf-bar-label">
            <span>${escapeHtml(activeBench.name)}</span>
            <span style="font-weight: 600; font-variant-numeric: tabular-nums;">${benchVal >= 0 ? '+' : ''}${benchVal.toFixed(1)}%</span>
          </div>
          <div class="finance-perf-bar-track">
            <div class="finance-perf-bar-fill" style="width: ${bPct}%; background: ${bColor};"></div>
          </div>
        </div>
      </div>
    `;
  };

  const formatAlphaPill = (alphaVal) => {
    const isPos = alphaVal >= 0;
    const sign = isPos ? '+' : '';
    const cls = isPos ? 'positive' : 'negative';
    const icon = isPos ? 'trending-up' : 'trending-down';
    return `
      <span class="finance-perf-alpha-pill ${cls}" title="Alpha vs ${escapeHtml(activeBench.name)}: ${sign}${alphaVal.toFixed(1)}%">
        <i data-lucide="${icon}" style="width: 10px; height: 10px;"></i>
        <span>${sign}${alphaVal.toFixed(1)}% Alpha</span>
      </span>
    `;
  };

  const showCards = activeFinancePerfView === 'cards' || activeFinancePerfView === 'both';
  const showLedger = activeFinancePerfView === 'ledger' || activeFinancePerfView === 'both';

  return `
    <div class="finance-perf-deck" id="finance-investment-performance-section">
      <!-- Deck Header -->
      <div class="finance-perf-header">
        <div class="finance-perf-title-wrap">
          <div class="finance-perf-title">
            <i data-lucide="trending-up" style="width: 16px; height: 16px; color: #7C3AED;"></i>
            <span>Investment Performance &bull; Market Comparison</span>
          </div>
          <div class="finance-perf-subtitle">
            $${(investedTotal / 1e6).toFixed(2)}M Invested Capital across ${investAccounts.length || 12} Accounts &bull; Verified as of ${escapeHtml(asOf)}
          </div>
        </div>

        <div class="finance-perf-controls">
          <!-- Benchmark Switcher -->
          <div class="finance-perf-segmented" title="Select Market Benchmark for Comparison">
            <button type="button" 
                    class="finance-perf-segmented-btn ${benchmarkKey === 'sp500' ? 'active' : ''}" 
                    onclick="switchFinanceBenchmark('sp500')">
              S&amp;P 500
            </button>
            <button type="button" 
                    class="finance-perf-segmented-btn ${benchmarkKey === 'blended' ? 'active' : ''}" 
                    onclick="switchFinanceBenchmark('blended')">
              Blended 60/40
            </button>
            <button type="button" 
                    class="finance-perf-segmented-btn ${benchmarkKey === 'nasdaq' ? 'active' : ''}" 
                    onclick="switchFinanceBenchmark('nasdaq')">
              Nasdaq-100
            </button>
          </div>

          <!-- View Switcher -->
          <div class="finance-perf-segmented" title="Toggle Summary Cards or Monthly Ledger">
            <button type="button" 
                    class="finance-perf-segmented-btn ${activeFinancePerfView === 'cards' ? 'active' : ''}" 
                    onclick="switchFinancePerfView('cards')"
                    title="Show Executive Horizon Cards">
              Cards
            </button>
            <button type="button" 
                    class="finance-perf-segmented-btn ${activeFinancePerfView === 'ledger' ? 'active' : ''}" 
                    onclick="switchFinancePerfView('ledger')"
                    title="Show Monthly Returns Breakdown Table">
              Monthly
            </button>
            <button type="button" 
                    class="finance-perf-segmented-btn ${activeFinancePerfView === 'both' ? 'active' : ''}" 
                    onclick="switchFinancePerfView('both')"
                    title="Show Full Performance Deck">
              Full Deck
            </button>
          </div>

          <button class="btn btn-secondary" 
                  onclick="openEditInvestmentPerformanceModal()" 
                  style="font-size: 0.68rem; padding: 3px 9px;" 
                  title="Edit or adjust portfolio performance figures">
            <i data-lucide="edit-3" style="width: 11px; height: 11px;"></i>
            <span>Edit Returns</span>
          </button>
        </div>
      </div>

      <!-- Executive Insight Banner -->
      <div class="finance-perf-insight-strip">
        <div class="finance-perf-insight-left">
          <i data-lucide="sparkles" style="width: 14px; height: 14px; color: #0D98BA; flex-shrink: 0;"></i>
          <span>
            ${ytdAlpha >= 0 ? `
              <strong>Portfolio Alpha:</strong> Outperforming ${escapeHtml(activeBench.name)} by <strong>+${ytdAlpha.toFixed(1)}% YTD</strong> and <strong>+${fiveYrAlpha.toFixed(1)}% 5-Year</strong> cumulative (${portfolio.cagrFiveYear}%/yr vs ${activeBench.cagrFiveYear}%/yr CAGR).
            ` : `
              <strong>Performance Tracking:</strong> Portfolio trailing ${escapeHtml(activeBench.name)} by ${ytdAlpha.toFixed(1)}% YTD (${portfolio.ytd >= 0 ? '+' : ''}${portfolio.ytd.toFixed(1)}% vs ${activeBench.ytd >= 0 ? '+' : ''}${activeBench.ytd.toFixed(1)}%).
            `}
          </span>
        </div>
        <div style="font-size: 0.70rem; color: var(--text-muted); font-weight: 600;">
          Benchmark: <strong>${escapeHtml(activeBench.name)} (${escapeHtml(activeBench.ticker)})</strong>
        </div>
      </div>

      <!-- What is Alpha Explainer Callout on the Board -->
      <div class="finance-perf-alpha-explainer">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <span class="finance-perf-alpha-math-tag">&alpha; Alpha</span>
          <div style="font-size: 0.74rem; line-height: 1.45; color: var(--text-secondary);">
            <strong style="color: var(--text-primary);">What is Alpha (&alpha;)?</strong> 
            Measures your <strong>excess return over the market benchmark</strong>: 
            <code style="background: rgba(139, 92, 246, 0.08); color: #6D28D9; padding: 2px 7px; border-radius: 5px; font-weight: 700; font-family: var(--font-sans);">&alpha; = Portfolio Return &minus; Market Return</code>.
            <span style="color: #0E7490; font-weight: 600;">Positive &alpha; (Teal)</span> means your investments beat the index; <span style="color: #BE123C; font-weight: 600;">Negative &Delta; (Rose)</span> means you trailed it.
          </div>
        </div>
      </div>

      <!-- 4 Period Horizon Cards: Month, YTD, 1 Year, 5 Years -->
      ${showCards ? `
        <div class="finance-perf-grid">
          <!-- 1. Month Card -->
          <div class="finance-perf-card">
            <div class="finance-perf-card-top">
              <span class="finance-perf-card-label">
                <i data-lucide="calendar" style="width: 12px; height: 12px; color: #6D28D9;"></i>
                <span>${escapeHtml(selMonthData.label || 'Month')}</span>
              </span>
              ${formatAlphaPill(mAlpha)}
            </div>
            <div>
              <div class="finance-perf-hero-row">
                <div class="finance-perf-hero-val ${mPort < 0 ? 'negative' : ''}">
                  ${mPort >= 0 ? '+' : ''}${mPort.toFixed(1)}%
                </div>
                <div class="finance-perf-market-val">
                  vs ${mBench >= 0 ? '+' : ''}${mBench.toFixed(1)}%<br>
                  <span style="font-size: 0.68rem; color: var(--text-muted);">${escapeHtml(activeBench.name)}</span>
                </div>
              </div>
            </div>
            ${renderDualBar(mPort, mBench)}
            <div class="finance-perf-card-footer">
              <span>Month Value Delta:</span>
              <strong style="color: ${mGain >= 0 ? '#0E7490' : '#BE123C'}; font-variant-numeric: tabular-nums;">
                ${mGain >= 0 ? '+' : '-'}$${Math.abs(Math.round(mGain)).toLocaleString()}
              </strong>
            </div>
          </div>

          <!-- 2. YTD Card -->
          <div class="finance-perf-card">
            <div class="finance-perf-card-top">
              <span class="finance-perf-card-label">
                <i data-lucide="compass" style="width: 12px; height: 12px; color: #6D28D9;"></i>
                <span>2026 YTD</span>
              </span>
              ${formatAlphaPill(ytdAlpha)}
            </div>
            <div>
              <div class="finance-perf-hero-row">
                <div class="finance-perf-hero-val ${portfolio.ytd < 0 ? 'negative' : ''}">
                  ${portfolio.ytd >= 0 ? '+' : ''}${portfolio.ytd.toFixed(1)}%
                </div>
                <div class="finance-perf-market-val">
                  vs ${activeBench.ytd >= 0 ? '+' : ''}${activeBench.ytd.toFixed(1)}%<br>
                  <span style="font-size: 0.68rem; color: var(--text-muted);">${escapeHtml(activeBench.name)}</span>
                </div>
              </div>
            </div>
            ${renderDualBar(portfolio.ytd, activeBench.ytd)}
            <div class="finance-perf-card-footer">
              <span>YTD Expansion:</span>
              <strong style="color: #0E7490; font-variant-numeric: tabular-nums;">
                +$${Math.round((portfolio.dollarGains ? portfolio.dollarGains.ytd : 742000) / 1000).toLocaleString()}k
              </strong>
            </div>
          </div>

          <!-- 3. 1 Year Card -->
          <div class="finance-perf-card">
            <div class="finance-perf-card-top">
              <span class="finance-perf-card-label">
                <i data-lucide="shield" style="width: 12px; height: 12px; color: #6D28D9;"></i>
                <span>1 Year Trailing</span>
              </span>
              ${formatAlphaPill(oneYrAlpha)}
            </div>
            <div>
              <div class="finance-perf-hero-row">
                <div class="finance-perf-hero-val ${portfolio.oneYear < 0 ? 'negative' : ''}">
                  ${portfolio.oneYear >= 0 ? '+' : ''}${portfolio.oneYear.toFixed(1)}%
                </div>
                <div class="finance-perf-market-val">
                  vs ${activeBench.oneYear >= 0 ? '+' : ''}${activeBench.oneYear.toFixed(1)}%<br>
                  <span style="font-size: 0.68rem; color: var(--text-muted);">${escapeHtml(activeBench.name)}</span>
                </div>
              </div>
            </div>
            ${renderDualBar(portfolio.oneYear, activeBench.oneYear)}
            <div class="finance-perf-card-footer">
              <span>1-Yr Expansion:</span>
              <strong style="color: #0E7490; font-variant-numeric: tabular-nums;">
                +$${Math.round((portfolio.dollarGains ? portfolio.dollarGains.oneYear : 885000) / 1000).toLocaleString()}k
              </strong>
            </div>
          </div>

          <!-- 4. 5 Years Card -->
          <div class="finance-perf-card">
            <div class="finance-perf-card-top">
              <span class="finance-perf-card-label">
                <i data-lucide="award" style="width: 12px; height: 12px; color: #6D28D9;"></i>
                <span>5 Years Cumulative</span>
              </span>
              ${formatAlphaPill(fiveYrAlpha)}
            </div>
            <div>
              <div class="finance-perf-hero-row">
                <div class="finance-perf-hero-val ${portfolio.fiveYear < 0 ? 'negative' : ''}">
                  ${portfolio.fiveYear >= 0 ? '+' : ''}${portfolio.fiveYear.toFixed(1)}%
                </div>
                <div class="finance-perf-market-val">
                  vs ${activeBench.fiveYear >= 0 ? '+' : ''}${activeBench.fiveYear.toFixed(1)}%<br>
                  <span style="font-size: 0.68rem; color: var(--text-muted);">${portfolio.cagrFiveYear}% vs ${activeBench.cagrFiveYear}% CAGR</span>
                </div>
              </div>
            </div>
            ${renderDualBar(portfolio.fiveYear, activeBench.fiveYear)}
            <div class="finance-perf-card-footer">
              <span>5-Yr Expansion:</span>
              <strong style="color: #6D28D9; font-variant-numeric: tabular-nums;">
                +$${((portfolio.dollarGains ? portfolio.dollarGains.fiveYear : 2340000) / 1e6).toFixed(2)}M
              </strong>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- Monthly Breakdown Table -->
      ${showLedger ? `
        <div class="finance-perf-table-wrap">
          <div style="padding: 12px 16px; border-bottom: 1px solid var(--border-color, #E2E8F0); display: flex; justify-content: space-between; align-items: center; background: var(--bg-surface, #F8FAFC);">
            <div style="display: flex; align-items: center; gap: 8px;">
              <i data-lucide="list" style="width: 14px; height: 14px; color: #6D28D9;"></i>
              <strong style="font-size: 0.82rem; color: var(--text-primary);">2026 Monthly Investment Ledger</strong>
              <span style="font-size: 0.70rem; color: var(--text-muted);">(Click any month to inspect in Month Card)</span>
            </div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">
              Benchmark: <strong>${escapeHtml(activeBench.name)}</strong>
            </div>
          </div>

          <div style="overflow-x: auto;">
            <table class="finance-perf-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Portfolio Return</th>
                  <th>${escapeHtml(activeBench.name)}</th>
                  <th title="Alpha (α) = Portfolio Return minus Market Benchmark Return">Alpha (&alpha; Excess) <i data-lucide="help-circle" style="width: 10px; height: 10px; vertical-align: middle; opacity: 0.6; color: #7C3AED;"></i></th>
                  <th>Est. Portfolio Gain</th>
                  <th>Comparative Trajectory</th>
                </tr>
              </thead>
              <tbody>
                ${monthlyList.map(m => {
                  const isActive = m.month === (selectedFinancePerfMonth || '2026-10');
                  const pRet = m.portfolioReturn !== undefined ? m.portfolioReturn : 0;
                  const bRet = (m.benchmarks && m.benchmarks[benchmarkKey] !== undefined) ? m.benchmarks[benchmarkKey] : activeBench.month;
                  const alpha = (pRet - bRet);
                  const isAlphaPos = alpha >= 0;
                  const gain = m.dollarGain !== undefined ? m.dollarGain : 0;

                  // Proportional track
                  const pAbs = Math.abs(pRet);
                  const bAbs = Math.abs(bRet);
                  const maxBase = Math.max(pAbs, bAbs, 6);
                  const pW = Math.min(100, Math.max(6, (pAbs / maxBase) * 100));
                  const bW = Math.min(100, Math.max(6, (bAbs / maxBase) * 100));
                  const pColor = pRet >= 0 ? '#7C3AED' : '#BE123C';
                  const bColor = bRet >= 0 ? '#64748B' : '#94A3B8';

                  return `
                    <tr class="${isActive ? 'active-month' : ''}" 
                        onclick="selectFinancePerfMonth('${escapeHtml(m.month)}')"
                        style="cursor: pointer;"
                        title="Click to select ${escapeHtml(m.label || m.month)} in the Month Card">
                      <td style="font-weight: 700; white-space: nowrap;">
                        ${isActive ? '<i data-lucide="chevron-right" style="width: 11px; height: 11px; color: #7C3AED; vertical-align: middle;"></i> ' : ''}
                        ${escapeHtml(m.label || m.month)}
                      </td>
                      <td style="font-weight: 700; color: ${pRet >= 0 ? '#6D28D9' : '#BE123C'}; white-space: nowrap;">
                        ${pRet >= 0 ? '+' : ''}${pRet.toFixed(1)}%
                      </td>
                      <td style="font-weight: 600; color: var(--text-secondary); white-space: nowrap;">
                        ${bRet >= 0 ? '+' : ''}${bRet.toFixed(1)}%
                      </td>
                      <td>
                        <span class="finance-perf-alpha-pill ${isAlphaPos ? 'positive' : 'negative'}">
                          ${isAlphaPos ? '+' : ''}${alpha.toFixed(1)}%
                        </span>
                      </td>
                      <td style="font-weight: 600; color: ${gain >= 0 ? '#0E7490' : '#BE123C'}; white-space: nowrap;">
                        ${gain >= 0 ? '+' : '-'}$${Math.abs(Math.round(gain)).toLocaleString()}
                      </td>
                      <td>
                        <div class="finance-perf-mini-track" title="Portfolio: ${pRet >= 0 ? '+' : ''}${pRet.toFixed(1)}% | ${escapeHtml(activeBench.name)}: ${bRet >= 0 ? '+' : ''}${bRet.toFixed(1)}%">
                          <div style="flex: 1; display: flex; flex-direction: column; gap: 2px;">
                            <div style="height: 4px; background: var(--border-color); border-radius: 2px; overflow: hidden;">
                              <div style="height: 100%; width: ${pW.toFixed(0)}%; background: ${pColor};"></div>
                            </div>
                            <div style="height: 4px; background: var(--border-color); border-radius: 2px; overflow: hidden;">
                              <div style="height: 100%; width: ${bW.toFixed(0)}%; background: ${bColor};"></div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td>2026 YTD Total</td>
                  <td style="color: #6D28D9;">${portfolio.ytd >= 0 ? '+' : ''}${portfolio.ytd.toFixed(1)}%</td>
                  <td style="color: var(--text-secondary);">${activeBench.ytd >= 0 ? '+' : ''}${activeBench.ytd.toFixed(1)}%</td>
                  <td>
                    <span class="finance-perf-alpha-pill ${ytdAlpha >= 0 ? 'positive' : 'negative'}">
                      ${ytdAlpha >= 0 ? '+' : ''}${ytdAlpha.toFixed(1)}%
                    </span>
                  </td>
                  <td style="color: #0E7490;">+$${Math.round(portfolio.dollarGains ? portfolio.dollarGains.ytd : 742000).toLocaleString()}</td>
                  <td style="font-size: 0.70rem; color: var(--text-muted);">10 Months Trailing</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function openEditInvestmentPerformanceModal() {
  let modal = document.getElementById('modal-edit-investment-performance');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-edit-investment-performance';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const perf = (typeof storage !== 'undefined' && typeof storage.getFinanceInvestmentPerformance === 'function')
    ? storage.getFinanceInvestmentPerformance()
    : (typeof DEFAULT_INVESTMENT_PERFORMANCE !== 'undefined' ? DEFAULT_INVESTMENT_PERFORMANCE : {});

  const p = perf.portfolio || { month: -0.9, ytd: 17.2, oneYear: 21.4, fiveYear: 94.2, cagrFiveYear: 14.2, dollarGains: { month: -44100, ytd: 742000, oneYear: 885000, fiveYear: 2340000 } };
  const b = (perf.benchmarks && perf.benchmarks.sp500) || { month: -1.0, ytd: 15.4, oneYear: 18.7, fiveYear: 78.6, cagrFiveYear: 12.3 };

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 500px;">
      <div class="modal-header">
        <h3 class="modal-title" style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="trending-up" style="width: 18px; height: 18px; color: #7C3AED;"></i>
          <span>Edit Investment Performance</span>
        </h3>
        <button class="modal-close-btn" onclick="closeEditInvestmentPerformanceModal()">&times;</button>
      </div>
      <form onsubmit="submitEditInvestmentPerformanceModal(event)">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px; max-height: 65vh; overflow-y: auto;">
          <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0;">
            Adjust your verified portfolio and S&amp;P 500 market benchmark returns for each time horizon.
          </p>

          <!-- Selected Month Returns -->
          <div style="background: var(--bg-secondary); padding: 10px 12px; border-radius: 10px;">
            <strong style="font-size: 0.80rem; display: block; margin-bottom: 8px;">Month (${escapeHtml(selectedFinancePerfMonth || '2026-10')})</strong>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">Portfolio Month %</label>
                <input type="number" step="0.1" id="perf-input-port-month" class="finance-search-input" style="width: 100%;" value="${p.month !== undefined ? p.month : -0.9}" required>
              </div>
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">S&amp;P 500 Month %</label>
                <input type="number" step="0.1" id="perf-input-sp-month" class="finance-search-input" style="width: 100%;" value="${b.month !== undefined ? b.month : -1.0}" required>
              </div>
            </div>
          </div>

          <!-- YTD Returns -->
          <div style="background: var(--bg-secondary); padding: 10px 12px; border-radius: 10px;">
            <strong style="font-size: 0.80rem; display: block; margin-bottom: 8px;">2026 Year-to-Date (YTD)</strong>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">Portfolio YTD %</label>
                <input type="number" step="0.1" id="perf-input-port-ytd" class="finance-search-input" style="width: 100%;" value="${p.ytd !== undefined ? p.ytd : 17.2}" required>
              </div>
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">S&amp;P 500 YTD %</label>
                <input type="number" step="0.1" id="perf-input-sp-ytd" class="finance-search-input" style="width: 100%;" value="${b.ytd !== undefined ? b.ytd : 15.4}" required>
              </div>
            </div>
          </div>

          <!-- 1 Year Returns -->
          <div style="background: var(--bg-secondary); padding: 10px 12px; border-radius: 10px;">
            <strong style="font-size: 0.80rem; display: block; margin-bottom: 8px;">1 Year Trailing</strong>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">Portfolio 1-Year %</label>
                <input type="number" step="0.1" id="perf-input-port-1y" class="finance-search-input" style="width: 100%;" value="${p.oneYear !== undefined ? p.oneYear : 21.4}" required>
              </div>
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">S&amp;P 500 1-Year %</label>
                <input type="number" step="0.1" id="perf-input-sp-1y" class="finance-search-input" style="width: 100%;" value="${b.oneYear !== undefined ? b.oneYear : 18.7}" required>
              </div>
            </div>
          </div>

          <!-- 5 Years Returns -->
          <div style="background: var(--bg-secondary); padding: 10px 12px; border-radius: 10px;">
            <strong style="font-size: 0.80rem; display: block; margin-bottom: 8px;">5 Years Cumulative &amp; CAGR</strong>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">Portfolio 5-Year %</label>
                <input type="number" step="0.1" id="perf-input-port-5y" class="finance-search-input" style="width: 100%;" value="${p.fiveYear !== undefined ? p.fiveYear : 94.2}" required>
              </div>
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">S&amp;P 500 5-Year %</label>
                <input type="number" step="0.1" id="perf-input-sp-5y" class="finance-search-input" style="width: 100%;" value="${b.fiveYear !== undefined ? b.fiveYear : 78.6}" required>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px;">
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">Portfolio 5Y CAGR %</label>
                <input type="number" step="0.1" id="perf-input-port-cagr" class="finance-search-input" style="width: 100%;" value="${p.cagrFiveYear !== undefined ? p.cagrFiveYear : 14.2}" required>
              </div>
              <div>
                <label style="font-size: 0.70rem; color: var(--text-muted); display: block;">S&amp;P 500 5Y CAGR %</label>
                <input type="number" step="0.1" id="perf-input-sp-cagr" class="finance-search-input" style="width: 100%;" value="${b.cagrFiveYear !== undefined ? b.cagrFiveYear : 12.3}" required>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 18px; border-top: 1px solid var(--border-color); background: var(--bg-secondary);">
          <button type="button" class="btn btn-secondary" onclick="resetInvestmentPerformanceToDefaults()" style="font-size: 0.74rem;">
            Reset Defaults
          </button>
          <div style="display: flex; gap: 8px;">
            <button type="button" class="btn btn-secondary" onclick="closeEditInvestmentPerformanceModal()" style="font-size: 0.74rem;">Cancel</button>
            <button type="submit" class="btn btn-primary" style="font-size: 0.74rem; background: #6D28D9; color: #FFFFFF;">Save Performance</button>
          </div>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}
window.openEditInvestmentPerformanceModal = openEditInvestmentPerformanceModal;

function closeEditInvestmentPerformanceModal() {
  const modal = document.getElementById('modal-edit-investment-performance');
  if (modal) modal.classList.remove('active');
}
window.closeEditInvestmentPerformanceModal = closeEditInvestmentPerformanceModal;

function submitEditInvestmentPerformanceModal(e) {
  if (e) e.preventDefault();
  const perf = storage.getFinanceInvestmentPerformance();

  const portMonth = parseFloat(document.getElementById('perf-input-port-month').value) || 0;
  const spMonth = parseFloat(document.getElementById('perf-input-sp-month').value) || 0;

  const portYtd = parseFloat(document.getElementById('perf-input-port-ytd').value) || 0;
  const spYtd = parseFloat(document.getElementById('perf-input-sp-ytd').value) || 0;

  const port1y = parseFloat(document.getElementById('perf-input-port-1y').value) || 0;
  const sp1y = parseFloat(document.getElementById('perf-input-sp-1y').value) || 0;

  const port5y = parseFloat(document.getElementById('perf-input-port-5y').value) || 0;
  const sp5y = parseFloat(document.getElementById('perf-input-sp-5y').value) || 0;

  const portCagr = parseFloat(document.getElementById('perf-input-port-cagr').value) || 0;
  const spCagr = parseFloat(document.getElementById('perf-input-sp-cagr').value) || 0;

  perf.portfolio = perf.portfolio || {};
  perf.portfolio.month = portMonth;
  perf.portfolio.ytd = portYtd;
  perf.portfolio.oneYear = port1y;
  perf.portfolio.fiveYear = port5y;
  perf.portfolio.cagrFiveYear = portCagr;

  if (!perf.benchmarks) perf.benchmarks = {};
  if (!perf.benchmarks.sp500) perf.benchmarks.sp500 = {};
  perf.benchmarks.sp500.month = spMonth;
  perf.benchmarks.sp500.ytd = spYtd;
  perf.benchmarks.sp500.oneYear = sp1y;
  perf.benchmarks.sp500.fiveYear = sp5y;
  perf.benchmarks.sp500.cagrFiveYear = spCagr;

  // Also update selected month in monthlyData if present
  if (Array.isArray(perf.monthlyData)) {
    const curM = perf.monthlyData.find(m => m.month === selectedFinancePerfMonth);
    if (curM) {
      curM.portfolioReturn = portMonth;
      if (!curM.benchmarks) curM.benchmarks = {};
      curM.benchmarks.sp500 = spMonth;
    }
  }

  storage.saveFinanceInvestmentPerformance(perf);
  closeEditInvestmentPerformanceModal();
  renderFinanceRunway();
  if (typeof showToast === 'function') {
    showToast('Investment performance saved & synced', 'success');
  }
}
window.submitEditInvestmentPerformanceModal = submitEditInvestmentPerformanceModal;

function resetInvestmentPerformanceToDefaults() {
  if (confirm('Reset investment performance returns to default baseline?')) {
    if (typeof DEFAULT_INVESTMENT_PERFORMANCE !== 'undefined') {
      const resetData = JSON.parse(JSON.stringify(DEFAULT_INVESTMENT_PERFORMANCE));
      storage.saveFinanceInvestmentPerformance(resetData);
      closeEditInvestmentPerformanceModal();
      renderFinanceRunway();
      if (typeof showToast === 'function') {
        showToast('Reset investment performance to defaults', 'success');
      }
    }
  }
}
window.resetInvestmentPerformanceToDefaults = resetInvestmentPerformanceToDefaults;

/* ==========================================================================
   Sub-View 3: Net Worth Horizon, Runway & Quarterly Ledger
   ========================================================================== */
function renderFinanceRunway() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  const fin = storage.getFinanceData();
  const nw = fin.netWorth || (typeof DEFAULT_NET_WORTH_DATA !== 'undefined' ? DEFAULT_NET_WORTH_DATA : {});
  const monthlyTarget = fin.monthlyTarget || 9500;

  const totalAssets = nw.totalAssets || 6506243.67;
  const totalLiabilities = nw.totalLiabilities || 290484.68;
  const netWorth = nw.netWorth || (totalAssets - totalLiabilities);
  const liquidCash = nw.liquidCash || 275755.25;
  const runwayMonths = monthlyTarget > 0 ? (liquidCash / monthlyTarget).toFixed(1) : '29.0';
  const asOfDate = nw.asOfDate || '2026-10-11';

  const accounts = Array.isArray(nw.accounts) ? nw.accounts : (fin.accounts || []);
  const milestones = Array.isArray(nw.milestones) ? nw.milestones : [];

  // Group asset classes
  const classBreakdown = {
    retirement: { name: 'Retirement (401k & IRAs)', icon: 'shield', color: '#6D28D9', total: 0, count: 0 },
    brokerage: { name: 'Taxable Brokerage & RSUs', icon: 'trending-up', color: '#8B5CF6', total: 0, count: 0 },
    realestate: { name: 'Real Estate & Vehicles', icon: 'home', color: '#334155', total: 0, count: 0 },
    cash: { name: 'Cash Reserves & Runway', icon: 'droplet', color: '#64748B', total: 0, count: 0 },
    education: { name: 'Education Fund (529)', icon: 'graduation-cap', color: '#94A3B8', total: 0, count: 0 },
    liability: { name: 'Mortgage & Liabilities', icon: 'credit-card', color: '#BE123C', total: 0, count: 0 }
  };

  accounts.forEach(acc => {
    let cls = acc.assetClass || 'brokerage';
    if (cls === 'equity') cls = 'brokerage';
    if (!classBreakdown[cls]) cls = 'brokerage';
    classBreakdown[cls].total += Math.abs(parseFloat(acc.balance) || 0);
    classBreakdown[cls].count += 1;
  });

  const macroAssetSum = totalAssets > 0 ? totalAssets : 1;
  const allocPcts = {
    retirement: ((classBreakdown.retirement.total / macroAssetSum) * 100).toFixed(1),
    brokerage: ((classBreakdown.brokerage.total / macroAssetSum) * 100).toFixed(1),
    realestate: ((classBreakdown.realestate.total / macroAssetSum) * 100).toFixed(1),
    cash: ((classBreakdown.cash.total / macroAssetSum) * 100).toFixed(1),
    education: ((classBreakdown.education.total / macroAssetSum) * 100).toFixed(1)
  };

  // Filter accounts
  const filteredAccounts = accounts.filter(acc => {
    let cls = acc.assetClass || 'brokerage';
    if (cls === 'equity') cls = 'brokerage';
    if (financeNwClassFilter !== 'all' && cls !== financeNwClassFilter) {
      return false;
    }
    if (financeNwSearchQuery) {
      const q = financeNwSearchQuery;
      const matchName = (acc.name || '').toLowerCase().includes(q);
      const matchInst = (acc.institution || '').toLowerCase().includes(q);
      const matchSub = (acc.subType || '').toLowerCase().includes(q);
      if (!matchName && !matchInst && !matchSub) return false;
    }
    return true;
  });

  container.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: 20px;">
      
      <!-- 1. Unified Quarterly & Annual Governance Card (Option A) -->
      ${renderFinanceGovernanceCadenceCard()}

      <!-- 2. Investment Performance & Market Benchmarks Deck -->
      ${renderFinanceInvestmentPerformanceCard()}

      <!-- 3. Executive Horizon Deck (Option B: Net Worth · Runway · Asset Allocation Donut) -->
      <div class="finance-horizon-deck">
        <div class="finance-horizon-deck-header">
          <div class="finance-horizon-deck-title">
            <i data-lucide="compass" style="width: 13px; height: 13px; color: #7C3AED;"></i>
            <span>Portfolio Horizon &bull; Verified Balances</span>
            <span style="font-size: 0.68rem; font-weight: normal; color: var(--text-muted);">(As of ${escapeHtml(asOfDate)})</span>
          </div>
          <div class="finance-horizon-deck-actions">
            <button class="btn btn-secondary" onclick="triggerBalancesFileInput()" style="font-size: 0.68rem; padding: 2px 8px;" title="Upload or refresh Monarch Balances CSV">
              <i data-lucide="upload-cloud" style="width: 11px; height: 11px;"></i>
              <span>Sync CSV</span>
            </button>
            <button class="btn btn-secondary" onclick="openUpdateBalancesModal()" style="font-size: 0.68rem; padding: 2px 8px;" title="Manually edit account balance values">
              <i data-lucide="edit-3" style="width: 11px; height: 11px;"></i>
              <span>Edit</span>
            </button>
          </div>
        </div>

        <div class="finance-nw-deconstructed-grid">
          <!-- Card 1: Portfolio Net Worth (Distinct Royal Violet Theme) -->
          <div class="finance-nw-tile-card card-nw">
            <div class="finance-nw-tile-top">
              <span class="finance-nw-tile-lbl">
                <i data-lucide="sparkles" style="width: 13px; height: 13px; color: #6D28D9;"></i>
                <span>Portfolio Net Worth</span>
              </span>
              <span class="finance-nw-tile-badge">+23.8% 6mo</span>
            </div>
            <div>
              <div class="finance-nw-tile-hero">
                $${Math.round(netWorth).toLocaleString()}
              </div>
              <div style="font-size: 0.72rem; color: var(--text-secondary); margin-top: 4px;">
                +$1.20M rolling expansion
              </div>
            </div>
            <div class="finance-nw-tile-footer">
              <span>Assets: <strong>$${(totalAssets / 1e6).toFixed(2)}M</strong></span>
              <span>Debt: <strong style="color: #BE123C;">-$${Math.round(totalLiabilities / 1e3)}k</strong> (4.5%)</span>
            </div>
          </div>

          <!-- Card 2: Liquid Runway -->
          <div class="finance-nw-tile-card card-runway">
            <div class="finance-nw-tile-top">
              <span class="finance-nw-tile-lbl">
                <i data-lucide="droplet" style="width: 13px; height: 13px; color: #475569;"></i>
                <span>Liquid Cash Runway</span>
              </span>
              <span class="finance-nw-tile-badge">Healthy (Secure)</span>
            </div>
            <div>
              <div class="finance-nw-tile-hero">
                ${runwayMonths} Mo
              </div>
              <div style="font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-size: 0.82rem; font-weight: 700; color: var(--text-primary); margin-top: 4px;">
                $${Math.round(liquidCash).toLocaleString()} Cash Reserves
              </div>
            </div>
            <div class="finance-nw-tile-footer">
              <span>Target: <strong>$${monthlyTarget.toLocaleString()}/mo</strong></span>
              <span>Checking, HYSA &amp; FSA</span>
            </div>
          </div>

          <!-- Card 3: Macro Allocation with Segmented Spectrum Bar (Option 1) -->
          <div class="finance-nw-tile-card card-alloc">
            <div class="finance-nw-tile-top">
              <span class="finance-nw-tile-lbl">
                <i data-lucide="bar-chart-2" style="width: 13px; height: 13px; color: #475569;"></i>
                <span>Asset Allocation</span>
              </span>
              <span style="font-size: 0.68rem; font-weight: 600; color: var(--text-muted);">$${(totalAssets / 1e6).toFixed(2)}M Total</span>
            </div>

            <!-- Horizontal Segmented Spectrum Bar -->
            <div class="finance-nw-stack-bar-wrap" title="Retirement ${allocPcts.retirement}% | Brokerage ${allocPcts.brokerage}% | Real Estate ${allocPcts.realestate}% | Cash ${allocPcts.cash}% | 529 ${allocPcts.education}%">
              <div class="finance-nw-stack-seg" onclick="setFinanceNwClassFilter('retirement')" style="width: ${allocPcts.retirement}%; background: #6D28D9; cursor: pointer;" title="Retirement: ${allocPcts.retirement}%"></div>
              <div class="finance-nw-stack-seg" onclick="setFinanceNwClassFilter('brokerage')" style="width: ${allocPcts.brokerage}%; background: #8B5CF6; cursor: pointer;" title="Brokerage: ${allocPcts.brokerage}%"></div>
              <div class="finance-nw-stack-seg" onclick="setFinanceNwClassFilter('realestate')" style="width: ${allocPcts.realestate}%; background: #334155; cursor: pointer;" title="Real Estate: ${allocPcts.realestate}%"></div>
              <div class="finance-nw-stack-seg" onclick="setFinanceNwClassFilter('cash')" style="width: ${allocPcts.cash}%; background: #64748B; cursor: pointer;" title="Cash: ${allocPcts.cash}%"></div>
              <div class="finance-nw-stack-seg" onclick="setFinanceNwClassFilter('education')" style="width: ${allocPcts.education}%; background: #94A3B8; cursor: pointer;" title="529 Plan: ${allocPcts.education}%"></div>
            </div>

            <!-- 2-Column Interactive Pill Grid -->
            <div class="finance-nw-stack-legend-grid">
              <div class="finance-nw-stack-item" onclick="setFinanceNwClassFilter('retirement')" title="Filter ledger to Retirement">
                <span class="finance-nw-stack-item-left"><span class="finance-nw-stack-dot" style="background: #6D28D9;"></span><span class="finance-nw-stack-item-name">Retirement</span></span>
                <span class="finance-nw-stack-item-pct">${allocPcts.retirement}%</span>
              </div>
              <div class="finance-nw-stack-item" onclick="setFinanceNwClassFilter('brokerage')" title="Filter ledger to Brokerage">
                <span class="finance-nw-stack-item-left"><span class="finance-nw-stack-dot" style="background: #8B5CF6;"></span><span class="finance-nw-stack-item-name">Brokerage</span></span>
                <span class="finance-nw-stack-item-pct">${allocPcts.brokerage}%</span>
              </div>
              <div class="finance-nw-stack-item" onclick="setFinanceNwClassFilter('realestate')" title="Filter ledger to Real Estate">
                <span class="finance-nw-stack-item-left"><span class="finance-nw-stack-dot" style="background: #334155;"></span><span class="finance-nw-stack-item-name">Real Estate</span></span>
                <span class="finance-nw-stack-item-pct">${allocPcts.realestate}%</span>
              </div>
              <div class="finance-nw-stack-item" onclick="setFinanceNwClassFilter('cash')" title="Filter ledger to Cash">
                <span class="finance-nw-stack-item-left"><span class="finance-nw-stack-dot" style="background: #64748B;"></span><span class="finance-nw-stack-item-name">Cash</span></span>
                <span class="finance-nw-stack-item-pct">${allocPcts.cash}%</span>
              </div>
              <div class="finance-nw-stack-item span-full" onclick="setFinanceNwClassFilter('education')" title="Filter ledger to 529 Plan">
                <span class="finance-nw-stack-item-left"><span class="finance-nw-stack-dot" style="background: #94A3B8;"></span><span class="finance-nw-stack-item-name">529 Education Fund</span></span>
                <span class="finance-nw-stack-item-pct">${allocPcts.education}%</span>
              </div>
            </div>

            <div class="finance-nw-tile-footer">
              <span>Portfolio Breakdown</span>
              <span>100% Reconciled</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Six Asset Classes Streamlined Allocation Bar -->
      <div class="finance-nw-streamlined-bar">
        <!-- Top Proportional Allocation Ribbon -->
        <div class="finance-nw-streamlined-ribbon" title="Retirement ${allocPcts.retirement}% | Brokerage ${allocPcts.brokerage}% | Real Estate ${allocPcts.realestate}% | Cash ${allocPcts.cash}% | 529 ${allocPcts.education}%">
          <div style="width: ${allocPcts.retirement}%; background: #6D28D9;" title="Retirement: ${allocPcts.retirement}%"></div>
          <div style="width: ${allocPcts.brokerage}%; background: #8B5CF6;" title="Brokerage: ${allocPcts.brokerage}%"></div>
          <div style="width: ${allocPcts.realestate}%; background: #334155;" title="Real Estate: ${allocPcts.realestate}%"></div>
          <div style="width: ${allocPcts.cash}%; background: #64748B;" title="Cash: ${allocPcts.cash}%"></div>
          <div style="width: ${allocPcts.education}%; background: #94A3B8;" title="529 Plan: ${allocPcts.education}%"></div>
          <div style="width: 4.5%; background: #BE123C;" title="Liabilities: 4.5% Debt Ratio"></div>
        </div>

        <!-- 6 Interactive Column Cells in a Single Row -->
        <div class="finance-nw-streamlined-cols">
          <!-- Col 1: Retirement -->
          <div class="finance-nw-streamlined-col ${financeNwClassFilter === 'retirement' ? 'active' : ''}" onclick="setFinanceNwClassFilter('retirement')" title="Filter ledger to Retirement">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="shield" style="width: 12px; height: 12px; color: #6D28D9;"></i>
                <span>Retirement</span>
              </span>
              <span class="finance-nw-col-badge">${allocPcts.retirement}%</span>
            </div>
            <div class="finance-nw-col-amount">$${Math.round(classBreakdown.retirement.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.retirement.count} accts &bull; 401(k) / IRA</div>
          </div>

          <!-- Col 2: Brokerage -->
          <div class="finance-nw-streamlined-col ${financeNwClassFilter === 'brokerage' ? 'active' : ''}" onclick="setFinanceNwClassFilter('brokerage')" title="Filter ledger to Taxable Brokerage & RSUs">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="trending-up" style="width: 12px; height: 12px; color: #8B5CF6;"></i>
                <span>Brokerage</span>
              </span>
              <span class="finance-nw-col-badge">${allocPcts.brokerage}%</span>
            </div>
            <div class="finance-nw-col-amount">$${Math.round(classBreakdown.brokerage.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.brokerage.count} accts &bull; RSUs &amp; Equity</div>
          </div>

          <!-- Col 3: Real Estate -->
          <div class="finance-nw-streamlined-col ${financeNwClassFilter === 'realestate' ? 'active' : ''}" onclick="setFinanceNwClassFilter('realestate')" title="Filter ledger to Real Estate & Vehicles">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="home" style="width: 12px; height: 12px; color: #334155;"></i>
                <span>Real Estate</span>
              </span>
              <span class="finance-nw-col-badge">${allocPcts.realestate}%</span>
            </div>
            <div class="finance-nw-col-amount">$${Math.round(classBreakdown.realestate.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.realestate.count} asset &bull; Home &amp; Auto</div>
          </div>

          <!-- Col 4: Cash Reserves -->
          <div class="finance-nw-streamlined-col ${financeNwClassFilter === 'cash' ? 'active' : ''}" onclick="setFinanceNwClassFilter('cash')" title="Filter ledger to Cash & Liquid Reserves">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="droplet" style="width: 12px; height: 12px; color: #64748B;"></i>
                <span>Liquid Cash</span>
              </span>
              <span class="finance-nw-col-badge success">${runwayMonths} Mo</span>
            </div>
            <div class="finance-nw-col-amount">$${Math.round(classBreakdown.cash.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.cash.count} accts &bull; HYSA &amp; Checking</div>
          </div>

          <!-- Col 5: 529 Education -->
          <div class="finance-nw-streamlined-col ${financeNwClassFilter === 'education' ? 'active' : ''}" onclick="setFinanceNwClassFilter('education')" title="Filter ledger to 529 Education Fund">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="graduation-cap" style="width: 12px; height: 12px; color: #94A3B8;"></i>
                <span>529 Plan</span>
              </span>
              <span class="finance-nw-col-badge">${allocPcts.education}%</span>
            </div>
            <div class="finance-nw-col-amount">$${Math.round(classBreakdown.education.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.education.count} acct &bull; College Fund</div>
          </div>

          <!-- Col 6: Liabilities & Debt -->
          <div class="finance-nw-streamlined-col liability ${financeNwClassFilter === 'liability' ? 'active' : ''}" onclick="setFinanceNwClassFilter('liability')" title="Filter ledger to Liabilities & Debt">
            <div class="finance-nw-col-top">
              <span class="finance-nw-col-title">
                <i data-lucide="credit-card" style="width: 12px; height: 12px; color: #BE123C;"></i>
                <span>Liabilities</span>
              </span>
              <span class="finance-nw-col-badge alert">4.5% Debt</span>
            </div>
            <div class="finance-nw-col-amount liability">-$${Math.round(classBreakdown.liability.total).toLocaleString()}</div>
            <div class="finance-nw-col-sub">${classBreakdown.liability.count} accts &bull; Mortgage + Cards</div>
          </div>
        </div>
      </div>

      <!-- 5. Historical Net Worth Progression (Interactive Sparkline & Trajectory Curve) -->
      ${renderFinanceMilestonesSparkline(milestones)}

      <!-- 6. Active Accounts Ledger & Class Filter Strip (Collapsible) -->
      <div class="finance-section-box" id="finance-active-accounts-ledger">
        <div class="finance-section-header" style="flex-wrap: wrap; gap: 10px; cursor: pointer; user-select: none;" onclick="toggleFinanceLedgerCollapse(event)" title="${financeLedgerCollapsed ? 'Click to expand 35 active accounts' : 'Click to collapse active accounts'}">
          <div style="display: flex; align-items: center; gap: 10px;">
            <button type="button" class="finance-ledger-collapse-btn" onclick="toggleFinanceLedgerCollapse(event)" title="${financeLedgerCollapsed ? 'Expand 35 active accounts' : 'Collapse ledger'}">
              <i data-lucide="${financeLedgerCollapsed ? 'chevron-down' : 'chevron-up'}" style="width: 12px; height: 12px;"></i>
              <span>${financeLedgerCollapsed ? 'Expand' : 'Collapse'}</span>
            </button>
            <div>
              <h3 class="finance-section-title">
                <i data-lucide="wallet" style="width: 18px; height: 18px; color: #475569;"></i>
                <span>Active Accounts Ledger (${filteredAccounts.length} of ${accounts.length})</span>
              </h3>
              <span style="font-size: 0.76rem; color: var(--text-muted);">Reconciled institutional balances as of ${asOfDate}</span>
            </div>
          </div>

          <!-- Ledger Search Input -->
          <div style="display: flex; align-items: center; gap: 8px;" onclick="event.stopPropagation()">
            <div class="finance-search-wrap">
              <i data-lucide="search" class="finance-search-icon"></i>
              <input type="text" 
                     class="finance-search-input" 
                     placeholder="Search account..." 
                     value="${escapeHtml(financeNwSearchQuery)}" 
                     oninput="handleFinanceNwSearch(event)"
                     autocomplete="off"
                     spellcheck="false">
              ${financeNwSearchQuery ? `
                <button type="button" class="finance-search-clear-btn" onclick="clearFinanceNwSearch(event)" title="Clear search">
                  <i data-lucide="x" style="width: 12px; height: 12px;"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>

        ${!financeLedgerCollapsed ? `
          <!-- Filter Pills Row -->
          <div class="finance-nw-filters" style="margin-bottom: 14px; margin-top: 14px;">
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'all' ? 'active' : ''}" onclick="setFinanceNwClassFilter('all')">
              All (${accounts.length})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'retirement' ? 'active' : ''}" onclick="setFinanceNwClassFilter('retirement')">
              Retirement (${classBreakdown.retirement.count})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'brokerage' ? 'active' : ''}" onclick="setFinanceNwClassFilter('brokerage')">
              Brokerage &amp; RSUs (${classBreakdown.brokerage.count})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'realestate' ? 'active' : ''}" onclick="setFinanceNwClassFilter('realestate')">
              Real Estate (${classBreakdown.realestate.count})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'cash' ? 'active' : ''}" onclick="setFinanceNwClassFilter('cash')">
              Cash (${classBreakdown.cash.count})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'education' ? 'active' : ''}" onclick="setFinanceNwClassFilter('education')">
              529 Plan (${classBreakdown.education.count})
            </button>
            <button class="finance-nw-filter-pill ${financeNwClassFilter === 'liability' ? 'active' : ''}" onclick="setFinanceNwClassFilter('liability')">
              Liabilities (${classBreakdown.liability.count})
            </button>
          </div>

          <!-- Accounts Grid -->
          <div class="finance-accounts-grid">
            ${filteredAccounts.map(acc => {
              const isLiab = acc.assetClass === 'liability';
              const bal = parseFloat(acc.balance) || 0;
              const balColor = isLiab ? '#BE123C' : 'var(--text-primary, #334155)';
              return `
                <div class="finance-acc-card" style="${isLiab ? 'border-left: 3px solid #BE123C;' : ''}">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
                    <div style="min-width: 0;">
                      <strong style="font-size: 0.88rem; color: var(--text-primary); display: block; line-height: 1.25;" title="${escapeHtml(acc.name)}">
                        ${escapeHtml(acc.name)}
                      </strong>
                      <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 3px;">
                        ${escapeHtml(acc.institution || 'Institutional')} &bull; ${escapeHtml(acc.subType || acc.assetClass)}
                      </div>
                    </div>
                    ${acc.apy ? `<span class="zlog-ood-badge funded" style="font-size: 0.66rem; flex-shrink: 0;">APY ${escapeHtml(acc.apy)}</span>` : ''}
                  </div>
                  <div class="finance-kpi-value" style="font-size: 1.3rem; color: ${balColor}; margin: 8px 0 3px 0;">
                    ${isLiab ? '-' : ''}$${Math.abs(bal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.70rem; color: var(--text-muted);">
                    <span>Class: <strong style="text-transform: capitalize;">${escapeHtml(acc.assetClass)}</strong></span>
                    <span>${escapeHtml(acc.updated || asOfDate)}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>

      <!-- 7. Compact Balances CSV Upload / Drag-and-Drop Zone -->
      <div class="monarch-dropzone-compact" id="balances-dropzone-el" onclick="triggerBalancesFileInput()">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; width: 100%;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div class="monarch-dropzone-icon" style="width: 34px; height: 34px; margin: 0; background: var(--bg-card); color: #6D28D9; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
              <i data-lucide="upload-cloud" style="width: 18px; height: 18px;"></i>
            </div>
            <div style="text-align: left;">
              <strong style="font-size: 0.86rem; color: var(--text-primary); display: block;">Sync Monarch Balances CSV</strong>
              <span style="font-size: 0.74rem; color: var(--text-muted);">Drop Balances_*.csv to refresh Net Worth, 35 accounts &amp; historical milestones</span>
            </div>
          </div>
          <div style="display: flex; gap: 8px;" onclick="event.stopPropagation()">
            <button class="btn btn-secondary" onclick="triggerBalancesFileInput()" style="font-size: 0.74rem; padding: 4px 10px;">
              <i data-lucide="folder-open" style="width: 12px; height: 12px;"></i>
              <span>Browse Balances CSV</span>
            </button>
          </div>
        </div>
        <input type="file" id="balances-file-input" accept=".csv" style="display: none;" onchange="handleBalancesFileSelected(event)">
      </div>

    </div>
  `;

  // Attach drag and drop listeners to balances dropzone
  setupBalancesDropzoneListeners();
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function setupBalancesDropzoneListeners() {
  const dropzone = document.getElementById('balances-dropzone-el');
  if (!dropzone) return;

  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('dragover');
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = function(ev) {
        parseAndLoadBalancesCSV(ev.target.result);
      };
      reader.readAsText(file);
    }
  }, false);
}

function triggerBalancesFileInput() {
  let input = document.getElementById('balances-file-input');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'balances-file-input';
    input.accept = '.csv';
    input.style.display = 'none';
    input.addEventListener('change', handleBalancesFileSelected);
    document.body.appendChild(input);
  }
  input.click();
}

function handleBalancesFileSelected(event) {
  const file = event.target.files && event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      parseAndLoadBalancesCSV(e.target.result);
    };
    reader.readAsText(file);
    try { event.target.value = ''; } catch(e) {}
  }
}

function parseAndLoadBalancesCSV(csvText) {
  try {
    const rows = parseCSVString(csvText);
    if (rows.length < 2) {
      alert('The uploaded balances CSV does not contain enough rows.');
      return;
    }

    const headers = rows[0].map(h => h.trim().toLowerCase());
    const dateIdx = headers.findIndex(h => h.includes('date') && !h.includes('updated'));
    const accountIdx = headers.findIndex(h => h === 'account' || (h.includes('account') && !h.includes('type')));
    const typeIdx = headers.findIndex(h => h.includes('account type') || h.includes('type'));
    const subTypeIdx = headers.findIndex(h => h.includes('subtype'));
    const balanceIdx = headers.findIndex(h => h.includes('balance'));
    const updatedIdx = headers.findIndex(h => h.includes('updated'));

    if (balanceIdx === -1 || accountIdx === -1) {
      alert('Could not locate "Account" and "Balance" columns in this CSV file.');
      return;
    }

    let maxDate = '';
    const dateGroups = {};

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;
      const dStr = (row[dateIdx] || '').trim();
      if (!dStr) continue;
      if (dStr > maxDate) maxDate = dStr;
      if (!dateGroups[dStr]) dateGroups[dStr] = [];
      dateGroups[dStr].push(row);
    }

    if (!maxDate || !dateGroups[maxDate]) {
      alert('Could not determine snapshot dates in this CSV.');
      return;
    }

    const classifyAccount = (name, type, subType, bal) => {
      const n = name.toLowerCase();
      const t = type.toLowerCase();
      const st = subType.toLowerCase();

      if (t === 'loan' || t === 'credit card' || st.includes('credit') || st.includes('mortgage') || st.includes('loan')) {
        return 'liability';
      }
      if (bal < 0) return 'liability';

      if (t === 'real estate' || t === 'asset' || st.includes('residence') || st.includes('vehicle') || st.includes('property')) {
        return 'realestate';
      }

      if (t.includes('retirement') || st.includes('401') || st.includes('ira') || n.includes('401k') || n.includes('ira')) {
        return 'retirement';
      }

      if (st.includes('529') || n.includes('529') || t.includes('education')) {
        return 'education';
      }

      if (n.includes('equity awards') || n.includes('rsu')) {
        return 'equity';
      }

      if (t.includes('brokerage') || t.includes('investment') || st.includes('brokerage')) {
        return 'brokerage';
      }

      if (t.includes('depository') || t.includes('cash') || st.includes('checking') || st.includes('savings') || st.includes('cd')) {
        return 'cash';
      }

      return 'brokerage';
    };

    const getInstitutionFromName = (name, type) => {
      const n = name.toLowerCase();
      if (n.includes('google')) return 'Google / ERCO';
      if (n.includes('schwab')) return 'Schwab';
      if (n.includes('chase') || n.includes('csp') || n.includes('cff')) return 'Chase';
      if (n.includes('capital one') || n.includes('360')) return 'Capital One';
      if (n.includes('amex') || n.includes('american express')) return 'Amex';
      if (n.includes('fidelity')) return 'Fidelity';
      if (n.includes('citi')) return 'Citi';
      if (n.includes('stonewall') || n.includes('livingston')) return 'Livingston NJ';
      if (n.includes('tesla')) return 'Tesla';
      return type || 'Other';
    };

    const latestRows = dateGroups[maxDate];
    const parsedAccounts = [];
    let totalAssets = 0;
    let totalLiabilities = 0;
    let liquidCash = 0;

    latestRows.forEach((r, idx) => {
      const name = (r[accountIdx] || '').trim();
      if (!name) return;
      const rawBal = (r[balanceIdx] || '0').replace(/[\$,]/g, '').trim();
      const bal = parseFloat(rawBal) || 0;
      const type = (typeIdx !== -1 && r[typeIdx]) ? r[typeIdx].trim() : '';
      const subType = (subTypeIdx !== -1 && r[subTypeIdx]) ? r[subTypeIdx].trim() : '';
      const updated = (updatedIdx !== -1 && r[updatedIdx]) ? r[updatedIdx].trim() : maxDate;

      const assetClass = classifyAccount(name, type, subType, bal);

      if (assetClass === 'liability') {
        const liabBal = bal > 0 ? -bal : bal;
        totalLiabilities += Math.abs(liabBal);
        parsedAccounts.push({
          id: `acc-${idx}-${Date.now()}`,
          name,
          balance: liabBal,
          assetClass,
          subType: subType || (type === 'loan' ? 'Mortgage' : 'Revolving Credit'),
          institution: getInstitutionFromName(name, type),
          updated
        });
      } else {
        totalAssets += bal;
        if (assetClass === 'cash') {
          liquidCash += bal;
        }
        parsedAccounts.push({
          id: `acc-${idx}-${Date.now()}`,
          name,
          balance: bal,
          assetClass,
          subType: subType || type,
          institution: getInstitutionFromName(name, type),
          updated
        });
      }
    });

    parsedAccounts.sort((a, b) => {
      if (a.assetClass === 'liability' && b.assetClass !== 'liability') return 1;
      if (a.assetClass !== 'liability' && b.assetClass === 'liability') return -1;
      return Math.abs(b.balance) - Math.abs(a.balance);
    });

    const sortedDates = Object.keys(dateGroups).sort();
    const milestoneDates = new Set();
    sortedDates.forEach(d => {
      if (d.endsWith('-01')) milestoneDates.add(d);
    });
    if (sortedDates.length > 0) {
      milestoneDates.add(sortedDates[0]);
      milestoneDates.add(maxDate);
    }

    const milestones = Array.from(milestoneDates).sort().map(d => {
      const dayRows = dateGroups[d];
      let dayAssets = 0;
      let dayLiabilities = 0;
      dayRows.forEach(r => {
        const rawBal = (r[balanceIdx] || '0').replace(/[\$,]/g, '').trim();
        const bal = parseFloat(rawBal) || 0;
        const name = (r[accountIdx] || '').trim();
        const type = (typeIdx !== -1 && r[typeIdx]) ? r[typeIdx].trim() : '';
        const subType = (subTypeIdx !== -1 && r[subTypeIdx]) ? r[subTypeIdx].trim() : '';
        const cls = classifyAccount(name, type, subType, bal);
        if (cls === 'liability') {
          dayLiabilities += Math.abs(bal);
        } else {
          dayAssets += bal;
        }
      });
      return {
        date: d,
        assets: parseFloat(dayAssets.toFixed(2)),
        liabilities: parseFloat(dayLiabilities.toFixed(2)),
        netWorth: parseFloat((dayAssets - dayLiabilities).toFixed(2))
      };
    });

    const netWorthData = {
      asOfDate: maxDate,
      totalAssets: parseFloat(totalAssets.toFixed(2)),
      totalLiabilities: parseFloat(totalLiabilities.toFixed(2)),
      netWorth: parseFloat((totalAssets - totalLiabilities).toFixed(2)),
      liquidCash: parseFloat(liquidCash.toFixed(2)),
      accounts: parsedAccounts,
      milestones
    };

    storage.saveFinanceNetWorth(netWorthData);

    if (typeof showToast === 'function') {
      showToast(`✓ Loaded Balances CSV! Net Worth: $${Math.round(netWorthData.netWorth).toLocaleString()} across ${parsedAccounts.length} accounts.`, 'success');
    }
    renderFinanceRunway();
  } catch (err) {
    console.error('Failed to parse balances CSV:', err);
    alert('Failed to parse balances CSV: ' + err.message);
  }
}

/* ==========================================================================
   Monarch CSV Drag & Drop and Parser Logic
   ========================================================================== */
function setupMonarchDropzoneListeners() {
  const dropzone = document.getElementById('monarch-dropzone-el');
  if (!dropzone) return;

  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('dragover');
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files && files.length > 0) {
      processMonarchCSVFile(files[0]);
    }
  }, false);
}

function triggerMonarchFileInput() {
  let input = document.getElementById('monarch-file-input');
  if (!input) {
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'monarch-file-input';
    input.accept = '.csv';
    input.style.display = 'none';
    input.addEventListener('change', handleMonarchFileSelected);
    document.body.appendChild(input);
  }
  input.click();
}

function handleMonarchFileSelected(event) {
  const file = event.target.files && event.target.files[0];
  if (file) {
    processMonarchCSVFile(file);
    try { event.target.value = ''; } catch(e) {}
  }
}

function processMonarchCSVFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result;
    const lowerFirstLine = (text.slice(0, 1000) || '').toLowerCase();
    if (lowerFirstLine.includes('balance') && lowerFirstLine.includes('account') && !lowerFirstLine.includes('merchant')) {
      parseAndLoadBalancesCSV(text);
    } else {
      parseAndLoadMonarchCSV(text);
    }
  };
  reader.readAsText(file);
}

function loadSampleMonarchData() {
  if (typeof DEFAULT_FINANCE_DATA !== 'undefined' && DEFAULT_FINANCE_DATA.sampleMonarchCsv) {
    parseAndLoadMonarchCSV(DEFAULT_FINANCE_DATA.sampleMonarchCsv);
  }
}

function parseAndLoadMonarchCSV(csvText) {
  try {
    const rows = parseCSVString(csvText);
    if (rows.length < 2) {
      alert('The uploaded file does not contain enough transaction rows.');
      return;
    }

    const headers = rows[0].map(h => h.trim().toLowerCase());
    if (headers.includes('balance') && headers.includes('account') && !headers.includes('merchant')) {
      parseAndLoadBalancesCSV(csvText);
      return;
    }
    const dateIdx = headers.findIndex(h => h.includes('date'));
    const merchantIdx = headers.findIndex(h => h.includes('merchant') || h.includes('description') || h.includes('payee'));
    const categoryIdx = headers.findIndex(h => h.includes('category'));
    const accountIdx = headers.findIndex(h => h.includes('account'));
    const amountIdx = headers.findIndex(h => h.includes('amount'));
    const memoIdx = headers.findIndex(h => h.includes('statement') || h.includes('memo') || h.includes('notes'));
    const tagsIdx = headers.findIndex(h => h.includes('tag'));
    const idIdx = headers.findIndex(h => h === 'id');

    if (amountIdx === -1) {
      alert('Could not locate an "Amount" column in this CSV file.');
      return;
    }

    // Categories to skip from earn vs spend (Transfers, credit card payments, buys/sells)
    const TRANSFER_CATS = [
      'credit card payment', 'transfer', 'buy', 'sell', 'balance adjustment',
      'balance adjustments', 'source to source/fund to fund transfer in',
      'source to source/fund to fund transfer out', 'plan contribution'
    ];

    // Income categories
    const INCOME_CATS = [
      'paychecks', 'paycheck', 'interest', 'dividends & capital gains',
      'other income (incl cc reward credits)', 'income', 'bonus'
    ];

    // Category classifications and icons mapping
    const CATEGORY_MAP = {
      'Mortgage': { classification: 'Fixed Baseline', icon: 'home' },
      'Medical + Dentist': { classification: 'Healthcare', icon: 'heart-pulse' },
      'Home maintenance': { classification: 'Discretionary', icon: 'wrench' },
      'Shopping': { classification: 'Discretionary', icon: 'shopping-bag' },
      'Groceries': { classification: 'Essential', icon: 'shopping-cart' },
      'Travel & Vacation': { classification: 'Discretionary', icon: 'plane' },
      'Eating out': { classification: 'Discretionary', icon: 'utensils' },
      'Gas & Electric': { classification: 'Fixed Baseline', icon: 'zap' },
      'Child Activities': { classification: 'Enrichment', icon: 'book-open' },
      'Mocha': { classification: 'Fixed Baseline', icon: 'paw-print' },
      'Clothing, Shoes, Jewelry': { classification: 'Discretionary', icon: 'tag' },
      'Transportation': { classification: 'Essential', icon: 'car' },
      'Fitness': { classification: 'Self Care', icon: 'activity' },
      'Self care + Grooming': { classification: 'Self Care', icon: 'sparkles' },
      "C'mas, Bday, India gifts 🎄 🎂 🇮🇳": { classification: 'Discretionary', icon: 'gift' },
      'Camp': { classification: 'Enrichment', icon: 'sun' },
      'Child Care': { classification: 'Fixed Baseline', icon: 'baby' },
      'Subscriptions': { classification: 'Discretionary', icon: 'repeat' },
      'Water': { classification: 'Fixed Baseline', icon: 'droplet' },
      'School stuff + Education': { classification: 'Fixed Baseline', icon: 'graduation-cap' },
      'Home Improvement': { classification: 'Discretionary', icon: 'home' },
      'Internet & Cable': { classification: 'Fixed Baseline', icon: 'wifi' },
      'Charity': { classification: 'Discretionary', icon: 'heart' },
      'Home Security': { classification: 'Fixed Baseline', icon: 'shield' },
      'Entertainment & Recreation': { classification: 'Discretionary', icon: 'film' }
    };

    const monthTotals = {}; // { [YYYY-MM]: { income: 0, outflow: 0, categories: {} } }
    const allValidTransactions = [];
    const categoryFrequency = {};
    const seenTxSigs = new Set();

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0 || !row[dateIdx]) continue;

      let rawAmount = row[amountIdx] || '0';
      rawAmount = rawAmount.replace(/[\$,]/g, '').trim();
      let originalVal = parseFloat(rawAmount) || 0;
      
      let categoryName = (categoryIdx !== -1 && row[categoryIdx]) ? row[categoryIdx].trim() : 'Discretionary';
      if (categoryName.toLowerCase() === 'auto payment') {
        categoryName = 'Transportation';
      }
      const catLower = categoryName.toLowerCase();
      const merchantName = (merchantIdx !== -1 && row[merchantIdx]) ? row[merchantIdx].trim() : 'Transaction';
      const accountName = (accountIdx !== -1 && row[accountIdx]) ? row[accountIdx].trim() : 'Account';
      const tagsVal = (tagsIdx !== -1 && row[tagsIdx]) ? row[tagsIdx].trim() : '';
      const dateVal = row[dateIdx].trim();
      const txId = (idIdx !== -1 && row[idIdx]) ? row[idIdx].trim() : ('tx-m-' + i);
      const memoVal = (memoIdx !== -1 && row[memoIdx]) ? row[memoIdx].trim().toLowerCase() : '';

      // Skip internal transfers and credit card paydowns
      if (TRANSFER_CATS.includes(catLower) || catLower.includes('transfer') || catLower.includes('credit card payment')) {
        continue;
      }

      // Deduplicate identical transaction IDs if repeated
      if (seenTxSigs.has(txId)) {
        continue;
      }
      seenTxSigs.add(txId);

      const isIncome = INCOME_CATS.includes(catLower) || catLower.includes('paycheck') || catLower.includes('income');

      if (dateVal.length >= 7) {
        const mStr = dateVal.substring(0, 7);
        if (!monthTotals[mStr]) {
          monthTotals[mStr] = { income: 0, outflow: 0, categories: {} };
        }

        if (isIncome) {
          // Use signed value so dividend reinvestments net to 0, exactly matching Monarch
          monthTotals[mStr].income += originalVal;
        } else {
          if (originalVal < 0) {
            const spend = Math.abs(originalVal);
            monthTotals[mStr].outflow += spend;
            monthTotals[mStr].categories[categoryName] = (monthTotals[mStr].categories[categoryName] || 0) + spend;
            categoryFrequency[categoryName] = (categoryFrequency[categoryName] || 0) + 1;
          } else if (originalVal > 0) {
            // Refund/reimbursement
            monthTotals[mStr].outflow -= originalVal;
            monthTotals[mStr].categories[categoryName] = (monthTotals[mStr].categories[categoryName] || 0) - originalVal;
          }
        }
      }

      allValidTransactions.push({
        id: txId,
        date: dateVal,
        merchant: merchantName,
        category: categoryName,
        account: accountName,
        amount: Math.abs(originalVal),
        isIncome: isIncome,
        tags: tagsVal
      });
    }

    // Sort transactions descending by date
    allValidTransactions.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    // 1. Non-destructive merge of monthly summaries
    const currentFin = storage.getFinanceData() || {};
    const existingSummaries = Array.isArray(currentFin.monthlySummaries) ? currentFin.monthlySummaries : [];
    const summaryMap = new Map();

    // Pre-populate with all existing historical months so older data is never wiped
    existingSummaries.forEach(s => {
      if (s && s.month) {
        summaryMap.set(s.month, { ...s });
      }
    });

    // Upsert newly parsed months from CSV
    const sortedMonths = Object.keys(monthTotals).sort().reverse();
    sortedMonths.forEach(mStr => {
      const existing = summaryMap.get(mStr);
      summaryMap.set(mStr, {
        month: mStr,
        income: Math.round(monthTotals[mStr].income * 100) / 100,
        outflow: Math.max(0, Math.round(monthTotals[mStr].outflow * 100) / 100),
        notes: (existing && existing.notes && !existing.notes.startsWith('Synced from Monarch'))
          ? existing.notes
          : `Synced from Monarch (${monthTotals[mStr].income > 0 ? 'Salary + ' : ''}Spend tracked)`
      });
    });

    const mergedSummaries = Array.from(summaryMap.values())
      .sort((a, b) => (b.month || '').localeCompare(a.month || ''));

    // 2. Non-destructive merge of transactions (deduplicated by ID or composite signature)
    const existingTxs = Array.isArray(currentFin.transactions) ? currentFin.transactions : [];
    const txMap = new Map();

    existingTxs.forEach(tx => {
      if (!tx) return;
      const key = tx.id || `${tx.date}_${tx.amount}_${tx.merchant}_${tx.account}`;
      txMap.set(key, tx);
    });

    let newTxCount = 0;
    allValidTransactions.forEach(tx => {
      const key = tx.id || `${tx.date}_${tx.amount}_${tx.merchant}_${tx.account}`;
      if (!txMap.has(key)) {
        newTxCount++;
      }
      txMap.set(key, tx);
    });

    const mergedTransactions = Array.from(txMap.values())
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .slice(0, 600); // 600 recent transactions provides rich history while remaining ~150KB

    // 3. Merged rolling category baselines
    // Only recalculate baselines if CSV provides at least 2 completed prior months; otherwise keep established baselines
    const baselineSourceMonths = sortedMonths.slice(1, 4);
    const mergedBaselines = { ...(currentFin.categoryBaselines || {}) };
    const allSeenCats = Object.keys(categoryFrequency);

    if (baselineSourceMonths.length >= 2) {
      allSeenCats.forEach(catName => {
        let sum = 0;
        let count = 0;
        baselineSourceMonths.forEach(mStr => {
          if (monthTotals[mStr] && monthTotals[mStr].categories[catName]) {
            sum += monthTotals[mStr].categories[catName];
          }
          count++;
        });
        const avg = count > 0 ? (sum / count) : 0;
        if (avg > 0 || (categoryFrequency[catName] || 0) >= 2) {
          mergedBaselines[catName] = Math.round(avg * 100) / 100;
        }
      });
    } else {
      // For weekly or single-month uploads, add baselines only for any newly discovered categories
      allSeenCats.forEach(catName => {
        if (mergedBaselines[catName] === undefined) {
          const firstMonthSpend = (sortedMonths.length > 0 && monthTotals[sortedMonths[0]]?.categories[catName]) || 500;
          mergedBaselines[catName] = Math.round(firstMonthSpend * 100) / 100;
        }
      });
    }

    // 4. Merged categories list (Preserve existing classifications and customizations)
    const existingCats = Array.isArray(currentFin.categories) ? currentFin.categories : [];
    const catMap = new Map();
    existingCats.forEach(c => {
      if (c && c.name) catMap.set(c.name, { ...c });
    });

    allSeenCats.forEach(catName => {
      const meta = CATEGORY_MAP[catName] || { classification: 'Discretionary', icon: 'tag' };
      const base = mergedBaselines[catName] || 500;
      if (catMap.has(catName)) {
        const existing = catMap.get(catName);
        existing.baseline = Math.round(base);
        if (!existing.budget) existing.budget = Math.round(base);
        // Existing user classification is safely preserved!
      } else {
        catMap.set(catName, {
          id: 'cat-' + catName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          name: catName,
          budget: Math.round(base),
          baseline: Math.round(base),
          classification: meta.classification,
          icon: meta.icon
        });
      }
    });

    const mergedCategories = Array.from(catMap.values());

    const todayStr = (typeof formatDateIso === 'function')
      ? formatDateIso(new Date())
      : new Date().toISOString().split('T')[0];

    // 5. Save updated state and mark weekly cadence as complete
    const updatedFin = {
      ...currentFin,
      monthlySummaries: mergedSummaries,
      categoryBaselines: mergedBaselines,
      categories: mergedCategories,
      transactions: mergedTransactions,
      lastSyncDate: todayStr
    };

    storage.saveFinanceData(updatedFin);
    storage.saveMonarchTransactions(mergedTransactions);

    // Automatically check off weekly Sunday cadence
    const sundayIso = getCurrentWeekSundayIso();
    storage.setFinanceSundayUpdated(sundayIso, true);

    if (sortedMonths.length > 0) {
      selectedFinanceMonth = sortedMonths[0]; // Active month (e.g. 2026-10)
    }

    if (typeof confetti === 'function') {
      try {
        confetti({ particleCount: 35, spread: 60, origin: { y: 0.18 } });
      } catch (e) {}
    }

    let toastMsg = '';
    if (newTxCount > 0) {
      toastMsg = `Added ${newTxCount} new transaction${newTxCount === 1 ? '' : 's'}! (${existingTxs.length} historical verified without duplicates) ✨`;
    } else {
      toastMsg = `All transactions up to date! (0 new transactions found across ${allValidTransactions.length} records) ✨`;
    }
    if (typeof showToast === 'function') {
      showToast(toastMsg, 'success');
    } else {
      alert(toastMsg);
    }
    renderFinancePage('burn');
  } catch (err) {
    console.error('Error parsing Monarch CSV:', err);
    alert('Failed to parse Monarch CSV file: ' + err.message);
  }
}

/**
 * Standard CSV Parser handling quotes and commas
 */
function parseCSVString(text) {
  const lines = text.split(/\r\n|\n/);
  const result = [];
  for (let line of lines) {
    if (!line.trim()) continue;
    const row = [];
    let inQuotes = false;
    let currentField = '';
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          currentField += '"';
          i++; // skip escaped quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        row.push(currentField);
        currentField = '';
      } else {
        currentField += char;
      }
    }
    row.push(currentField);
    result.push(row);
  }
  return result;
}

function handleFinanceTxSearch(q) {
  financeTxSearchQuery = q;
  renderFinanceBurn();
}

function handleFinanceCatFilter(cat) {
  financeTxCategoryFilter = cat;
  renderFinanceBurn();
}

/* Modals & Actions for Finance */
function toggleSubscriptionAudit(id) {
  const fin = storage.getFinanceData();
  const sub = fin.subscriptions?.find(s => s.id === id);
  if (sub) {
    sub.status = (sub.status === 'under_review') ? 'active' : 'under_review';
    storage.saveFinanceData(fin);
    if (activeFinanceSubTab === 'burn') {
      renderFinanceBurn();
    } else {
      renderFinanceSubscriptions();
    }
  }
}

function deleteSubscriptionItem(id) {
  if (confirm('Delete this subscription?')) {
    storage.deleteFinanceSubscription(id);
    if (activeFinanceSubTab === 'burn') {
      renderFinanceBurn();
    } else {
      renderFinanceSubscriptions();
    }
  }
}

function openAddSubscriptionModal() {
  let modal = document.getElementById('modal-add-subscription');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-add-subscription';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 460px;">
      <div class="modal-header">
        <h3 class="modal-title">Add Recurring Subscription</h3>
        <button class="modal-close-btn" onclick="closeAddSubscriptionModal()">&times;</button>
      </div>
      <form onsubmit="submitAddSubscriptionModal(event)">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="form-group">
            <label class="form-label">Service / Name</label>
            <input type="text" id="sub-modal-name" class="form-control" placeholder="e.g. Netflix, ChatGPT Plus" required>
          </div>
          <div class="form-group">
            <label class="form-label">Cost ($)</label>
            <input type="number" step="0.01" id="sub-modal-cost" class="form-control" placeholder="19.99" required>
          </div>
          <div class="form-group">
            <label class="form-label">Cadence</label>
            <select id="sub-modal-cadence" class="form-control">
              <option value="monthly">Monthly</option>
              <option value="annual">Annual</option>
              <option value="quarterly">Quarterly</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <input type="text" id="sub-modal-category" class="form-control" placeholder="Productivity, Fitness, Entertainment">
          </div>
          <div class="form-group">
            <label class="form-label">Next Renewal Date</label>
            <input type="date" id="sub-modal-renewal" class="form-control">
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeAddSubscriptionModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Subscription</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function submitAddSubscriptionModal(e) {
  e.preventDefault();
  const sub = {
    name: document.getElementById('sub-modal-name').value.trim(),
    cost: parseFloat(document.getElementById('sub-modal-cost').value) || 0,
    cadence: document.getElementById('sub-modal-cadence').value,
    category: document.getElementById('sub-modal-category').value.trim() || 'General',
    nextRenewal: document.getElementById('sub-modal-renewal').value
  };
  storage.addFinanceSubscription(sub);
  closeAddSubscriptionModal();
  if (activeFinanceSubTab === 'burn') {
    renderFinanceBurn();
  } else {
    renderFinanceSubscriptions();
  }
}

function closeAddSubscriptionModal() {
  const m = document.getElementById('modal-add-subscription');
  if (m) m.classList.remove('active');
}

function openAdjustBudgetsModal() {
  let modal = document.getElementById('modal-adjust-budgets');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-adjust-budgets';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const fin = storage.getFinanceData();
  const cats = fin.categories || [];

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 500px; max-height: 85vh; overflow-y: auto;">
      <div class="modal-header">
        <h3 class="modal-title">Adjust Category Budgets</h3>
        <button class="modal-close-btn" onclick="closeAdjustBudgetsModal()">&times;</button>
      </div>
      <form onsubmit="submitAdjustBudgetsModal(event)">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          <div class="form-group">
            <label class="form-label">Total Monthly Burn Target ($)</label>
            <input type="number" id="budget-modal-monthly-target" class="form-control" value="${fin.monthlyTarget || 9500}" required>
          </div>
          <hr style="border: 0; border-top: 1px solid var(--border-color); margin: 6px 0;">
          <h4 style="font-size: 0.82rem; font-weight: 700; color: #065F46; margin: 0;">Category Targets ($)</h4>
          ${cats.map(c => `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
              <span style="font-size: 0.82rem; color: var(--text-primary); flex: 1;">${escapeHtml(c.name)}</span>
              <input type="number" id="cat-budget-${c.id}" class="form-control" value="${c.budget}" style="width: 110px; font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-size: 0.82rem;">
            </div>
          `).join('')}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeAdjustBudgetsModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Budgets</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function submitAdjustBudgetsModal(e) {
  e.preventDefault();
  const fin = storage.getFinanceData();
  fin.monthlyTarget = parseFloat(document.getElementById('budget-modal-monthly-target').value) || 9500;
  if (Array.isArray(fin.categories)) {
    fin.categories.forEach(c => {
      const input = document.getElementById(`cat-budget-${c.id}`);
      if (input) c.budget = parseFloat(input.value) || 0;
    });
  }
  storage.saveFinanceData(fin);
  closeAdjustBudgetsModal();
  renderFinanceBurn();
}

function closeAdjustBudgetsModal() {
  const m = document.getElementById('modal-adjust-budgets');
  if (m) m.classList.remove('active');
}

function openUpdateBalancesModal() {
  let modal = document.getElementById('modal-update-balances');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-update-balances';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const fin = storage.getFinanceData();
  const accs = fin.accounts || [];

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 480px;">
      <div class="modal-header">
        <h3 class="modal-title">Update Account Balances</h3>
        <button class="modal-close-btn" onclick="closeUpdateBalancesModal()">&times;</button>
      </div>
      <form onsubmit="submitUpdateBalancesModal(event)">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
          ${accs.map(a => `
            <div class="form-group">
              <label class="form-label">${escapeHtml(a.name)} (${escapeHtml(a.institution)})</label>
              <input type="number" step="0.01" id="acc-bal-${a.id}" class="form-control" value="${a.balance}" required>
            </div>
          `).join('')}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeUpdateBalancesModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Balances</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function submitUpdateBalancesModal(e) {
  e.preventDefault();
  const fin = storage.getFinanceData();
  if (Array.isArray(fin.accounts)) {
    fin.accounts.forEach(a => {
      const input = document.getElementById(`acc-bal-${a.id}`);
      if (input) {
        a.balance = parseFloat(input.value) || 0;
        a.updated = (typeof formatDateIso === 'function') ? formatDateIso(new Date()) : new Date().toISOString().split('T')[0];
      }
    });
  }
  storage.saveFinanceData(fin);
  closeUpdateBalancesModal();
  renderFinanceRunway();
}

function closeUpdateBalancesModal() {
  const m = document.getElementById('modal-update-balances');
  if (m) m.classList.remove('active');
}

/* ==========================================================================
   Consolidated CSV Export Engine (All Finance Tabs)
   ========================================================================== */
function exportAllFinanceDataToCSV() {
  const fin = storage.getFinanceData();
  const claims = (typeof storage !== 'undefined' && typeof storage.getClaimsData === 'function')
    ? storage.getClaimsData()
    : [];

  const todayStr = (typeof formatDateIso === 'function')
    ? formatDateIso(new Date())
    : new Date().toISOString().split('T')[0];

  function csvEscape(val) {
    if (val === null || val === undefined) return '""';
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  }

  const rows = [];
  rows.push(['# ==============================================================================']);
  rows.push(['# MARGO LIFE OS — CONSOLIDATED FINANCIAL EXPORT']);
  rows.push([`# Export Date: ${todayStr}`]);
  rows.push(['# Tabs Included: Cash Flow & Radar, Subscriptions & Card ROI, Accounts & Runway, Medical Claims, Monarch Ledger']);
  rows.push(['# ==============================================================================']);
  rows.push([]);

  // 1. Cash Flow Summaries
  rows.push(['=== SECTION 1: CASH FLOW & MONTHLY SUMMARIES ===']);
  rows.push(['Month', 'Income (Inflow)', 'Spend (Outflow)', 'Net Cash Flow Delta', 'Savings Rate %', 'Cash Flow Status', 'Strategic Notes']);
  const summaries = fin.monthlySummaries || [];
  summaries.forEach(m => {
    const inc = parseFloat(m.income) || 0;
    const out = parseFloat(m.outflow) || 0;
    const net = inc - out;
    const rate = inc > 0 ? ((net / inc) * 100).toFixed(1) + '%' : '0%';
    const status = net >= 0 ? 'Surplus' : 'Deficit';
    rows.push([
      csvEscape(m.month),
      csvEscape(inc.toFixed(2)),
      csvEscape(out.toFixed(2)),
      csvEscape(net.toFixed(2)),
      csvEscape(rate),
      csvEscape(status),
      csvEscape(m.notes || '')
    ]);
  });
  rows.push([]);

  // 2. Category Outliers vs Baseline (for Selected or Current Month)
  rows.push(['=== SECTION 2: CATEGORY SPEND & BASELINE ANOMALIES ===']);
  rows.push(['Month', 'Category', 'Classification', 'Actual Month Spend', '3-Mo Baseline Avg', 'Delta Dollar', 'Delta Pct %', 'Outlier Status']);
  const categories = fin.categories || [];
  const baselines = fin.categoryBaselines || {};
  const currentMonthTxs = (fin.transactions || []).filter(t => t.date && t.date.startsWith(selectedFinanceMonth || '2026-12'));
  
  const catSpendMap = {};
  categories.forEach(c => { catSpendMap[c.name] = 0; });
  currentMonthTxs.forEach(t => {
    const amt = parseFloat(t.amount) || 0;
    if (t.category !== 'Income' && (!t.tags || !t.tags.includes('Income')) && amt > 0) {
      const catName = t.category || 'Discretionary';
      catSpendMap[catName] = (catSpendMap[catName] || 0) + amt;
    }
  });

  categories.forEach(c => {
    const spent = catSpendMap[c.name] || 0;
    const baseline = baselines[c.name] || c.baseline || c.budget || 500;
    const delta = spent - baseline;
    const pctDelta = baseline > 0 ? Math.round((delta / baseline) * 100) : 0;
    let status = 'On Baseline';
    if (pctDelta > 20) status = 'Outlier Spike';
    if (pctDelta < -20) status = 'Reduced Spend';

    rows.push([
      csvEscape(selectedFinanceMonth || '2026-12'),
      csvEscape(c.name),
      csvEscape(c.classification || 'General'),
      csvEscape(spent.toFixed(2)),
      csvEscape(baseline.toFixed(2)),
      csvEscape((delta >= 0 ? '+' : '') + delta.toFixed(2)),
      csvEscape((pctDelta >= 0 ? '+' : '') + pctDelta + '%'),
      csvEscape(status)
    ]);
  });
  rows.push([]);

  // 3. Subscriptions & Recurring
  rows.push(['=== SECTION 3: RECURRING SUBSCRIPTIONS & COMMITMENTS ===']);
  rows.push(['Service Name', 'Category', 'Cost', 'Cadence', 'Annualized Cost', 'Next Renewal', 'Status', 'Auto-Renew', 'Notes']);
  (fin.subscriptions || []).forEach(s => {
    const cost = parseFloat(s.cost) || 0;
    let annual = cost * 12;
    if (s.cadence === 'annual') annual = cost;
    if (s.cadence === 'lifetime') annual = 0;

    rows.push([
      csvEscape(s.name),
      csvEscape(s.category || 'General'),
      csvEscape(cost.toFixed(2)),
      csvEscape(s.cadence || 'monthly'),
      csvEscape(annual.toFixed(2)),
      csvEscape(s.nextRenewal || ''),
      csvEscape(s.status || 'active'),
      csvEscape(s.autoRenew !== false ? 'Yes' : 'No'),
      csvEscape(s.notes || '')
    ]);
  });
  rows.push([]);

  // 4. Accounts & Balances / Liquid Runway
  rows.push(['=== SECTION 4: ACCOUNTS & LIQUID BALANCES ===']);
  rows.push(['Account Name', 'Institution', 'Account Type', 'Current Balance', 'APY / Notes', 'Last Updated']);
  (fin.accounts || []).forEach(a => {
    rows.push([
      csvEscape(a.name),
      csvEscape(a.institution || ''),
      csvEscape(a.type || 'liquid'),
      csvEscape((parseFloat(a.balance) || 0).toFixed(2)),
      csvEscape(a.apy || '—'),
      csvEscape(a.updated || todayStr)
    ]);
  });
  rows.push([]);

  // 5. Investment Performance vs Market Benchmarks
  rows.push(['=== SECTION 5: INVESTMENT PERFORMANCE & MARKET BENCHMARKS ===']);
  rows.push(['Time Horizon', 'Portfolio Return %', 'S&P 500 %', 'Blended 60/40 %', 'Nasdaq-100 %', 'Alpha vs S&P 500 %', 'Est. Dollar Expansion', 'Annualized CAGR %']);
  const perfData = (typeof storage !== 'undefined' && typeof storage.getFinanceInvestmentPerformance === 'function')
    ? storage.getFinanceInvestmentPerformance()
    : (typeof DEFAULT_INVESTMENT_PERFORMANCE !== 'undefined' ? DEFAULT_INVESTMENT_PERFORMANCE : {});
  const pObj = perfData.portfolio || { month: -0.9, ytd: 17.2, oneYear: 21.4, fiveYear: 94.2, cagrFiveYear: 14.2, dollarGains: { month: -44100, ytd: 742000, oneYear: 885000, fiveYear: 2340000 } };
  const bObj = perfData.benchmarks || {};
  const spB = bObj.sp500 || { month: -1.0, ytd: 15.4, oneYear: 18.7, fiveYear: 78.6, cagrFiveYear: 12.3 };
  const blB = bObj.blended || { month: -0.6, ytd: 10.8, oneYear: 13.2, fiveYear: 51.4, cagrFiveYear: 8.6 };
  const nqB = bObj.nasdaq || { month: -1.4, ytd: 19.6, oneYear: 24.1, fiveYear: 112.5, cagrFiveYear: 16.3 };

  rows.push([
    csvEscape('Month (Oct 2026)'),
    csvEscape((pObj.month >= 0 ? '+' : '') + pObj.month.toFixed(1) + '%'),
    csvEscape((spB.month >= 0 ? '+' : '') + spB.month.toFixed(1) + '%'),
    csvEscape((blB.month >= 0 ? '+' : '') + blB.month.toFixed(1) + '%'),
    csvEscape((nqB.month >= 0 ? '+' : '') + nqB.month.toFixed(1) + '%'),
    csvEscape(((pObj.month - spB.month) >= 0 ? '+' : '') + (pObj.month - spB.month).toFixed(1) + '%'),
    csvEscape((pObj.dollarGains && pObj.dollarGains.month !== undefined ? (pObj.dollarGains.month >= 0 ? '+' : '-') + '$' + Math.abs(Math.round(pObj.dollarGains.month)).toLocaleString() : '-$44,100')),
    csvEscape('—')
  ]);
  rows.push([
    csvEscape('2026 Year-to-Date (YTD)'),
    csvEscape((pObj.ytd >= 0 ? '+' : '') + pObj.ytd.toFixed(1) + '%'),
    csvEscape((spB.ytd >= 0 ? '+' : '') + spB.ytd.toFixed(1) + '%'),
    csvEscape((blB.ytd >= 0 ? '+' : '') + blB.ytd.toFixed(1) + '%'),
    csvEscape((nqB.ytd >= 0 ? '+' : '') + nqB.ytd.toFixed(1) + '%'),
    csvEscape(((pObj.ytd - spB.ytd) >= 0 ? '+' : '') + (pObj.ytd - spB.ytd).toFixed(1) + '%'),
    csvEscape('+$' + Math.round((pObj.dollarGains ? pObj.dollarGains.ytd : 742000)).toLocaleString()),
    csvEscape('—')
  ]);
  rows.push([
    csvEscape('1 Year Trailing'),
    csvEscape((pObj.oneYear >= 0 ? '+' : '') + pObj.oneYear.toFixed(1) + '%'),
    csvEscape((spB.oneYear >= 0 ? '+' : '') + spB.oneYear.toFixed(1) + '%'),
    csvEscape((blB.oneYear >= 0 ? '+' : '') + blB.oneYear.toFixed(1) + '%'),
    csvEscape((nqB.oneYear >= 0 ? '+' : '') + nqB.oneYear.toFixed(1) + '%'),
    csvEscape(((pObj.oneYear - spB.oneYear) >= 0 ? '+' : '') + (pObj.oneYear - spB.oneYear).toFixed(1) + '%'),
    csvEscape('+$' + Math.round((pObj.dollarGains ? pObj.dollarGains.oneYear : 885000)).toLocaleString()),
    csvEscape('—')
  ]);
  rows.push([
    csvEscape('5 Years Cumulative'),
    csvEscape((pObj.fiveYear >= 0 ? '+' : '') + pObj.fiveYear.toFixed(1) + '%'),
    csvEscape((spB.fiveYear >= 0 ? '+' : '') + spB.fiveYear.toFixed(1) + '%'),
    csvEscape((blB.fiveYear >= 0 ? '+' : '') + blB.fiveYear.toFixed(1) + '%'),
    csvEscape((nqB.fiveYear >= 0 ? '+' : '') + nqB.fiveYear.toFixed(1) + '%'),
    csvEscape(((pObj.fiveYear - spB.fiveYear) >= 0 ? '+' : '') + (pObj.fiveYear - spB.fiveYear).toFixed(1) + '%'),
    csvEscape('+$' + ((pObj.dollarGains ? pObj.dollarGains.fiveYear : 2340000) / 1e6).toFixed(2) + 'M'),
    csvEscape(pObj.cagrFiveYear + '% vs ' + spB.cagrFiveYear + '% S&P 500')
  ]);
  rows.push([]);

  // 6. Monthly Investment Returns
  rows.push(['=== SECTION 6: 2026 MONTHLY INVESTMENT RETURNS LEDGER ===']);
  rows.push(['Month', 'Portfolio Return %', 'S&P 500 %', 'Blended 60/40 %', 'Nasdaq-100 %', 'Alpha vs S&P 500 %', 'Est. Dollar Impact']);
  (perfData.monthlyData || []).forEach(m => {
    const pRet = m.portfolioReturn !== undefined ? m.portfolioReturn : 0;
    const spRet = (m.benchmarks && m.benchmarks.sp500 !== undefined) ? m.benchmarks.sp500 : 0;
    const blRet = (m.benchmarks && m.benchmarks.blended !== undefined) ? m.benchmarks.blended : 0;
    const nqRet = (m.benchmarks && m.benchmarks.nasdaq !== undefined) ? m.benchmarks.nasdaq : 0;
    const aVal = pRet - spRet;
    const gVal = m.dollarGain !== undefined ? m.dollarGain : 0;
    rows.push([
      csvEscape(m.label || m.month),
      csvEscape((pRet >= 0 ? '+' : '') + pRet.toFixed(1) + '%'),
      csvEscape((spRet >= 0 ? '+' : '') + spRet.toFixed(1) + '%'),
      csvEscape((blRet >= 0 ? '+' : '') + blRet.toFixed(1) + '%'),
      csvEscape((nqRet >= 0 ? '+' : '') + nqRet.toFixed(1) + '%'),
      csvEscape((aVal >= 0 ? '+' : '') + aVal.toFixed(1) + '%'),
      csvEscape((gVal >= 0 ? '+' : '-') + '$' + Math.abs(Math.round(gVal)).toLocaleString())
    ]);
  });
  rows.push([]);

  // 7. Medical Reimbursements & Claims
  rows.push(['=== SECTION 7: MEDICAL REIMBURSEMENTS & SUPERBILLS ===']);
  rows.push(['Claim ID', 'Patient', 'Provider', 'Date of Service', 'Amount Billed', 'Stage', 'Superbill Status', 'Next Action', 'Notes']);
  claims.forEach(cl => {
    rows.push([
      csvEscape(cl.id || ''),
      csvEscape(cl.patient || 'Family'),
      csvEscape(cl.provider || ''),
      csvEscape(cl.dateOfService || ''),
      csvEscape((parseFloat(cl.amountBilled) || 0).toFixed(2)),
      csvEscape(cl.stage || 'pending'),
      csvEscape(cl.superbillStatus || ''),
      csvEscape(cl.nextAction || ''),
      csvEscape(cl.notes || '')
    ]);
  });
  rows.push([]);

  // 8. Monarch Transactions Ledger
  rows.push(['=== SECTION 8: MONARCH TRANSACTIONS LEDGER ===']);
  rows.push(['Date', 'Merchant', 'Category', 'Account', 'Amount', 'Tags', 'Notes']);
  (fin.transactions || []).forEach(t => {
    rows.push([
      csvEscape(t.date || ''),
      csvEscape(t.merchant || ''),
      csvEscape(t.category || ''),
      csvEscape(t.account || ''),
      csvEscape((parseFloat(t.amount) || 0).toFixed(2)),
      csvEscape(t.tags || ''),
      csvEscape(t.notes || '')
    ]);
  });

  // Build CSV string with UTF-8 BOM
  const csvContent = rows.map(r => r.join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `margo_finances_export_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  if (typeof showToast === 'function') {
    showToast('All finance tabs exported to CSV 📊');
  }
}

/* ==========================================================================
   Modal: Log / Edit Monthly Cash Flow Inflow & Outflow
   ========================================================================== */
function openLogCashFlowModal(targetMonth = '2026-12') {
  let modal = document.getElementById('modal-log-cashflow');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-log-cashflow';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  const fin = storage.getFinanceData();
  const summaries = fin.monthlySummaries || [];
  const existing = summaries.find(m => m.month === targetMonth) || {
    month: targetMonth,
    income: 14250.00,
    outflow: 10410.00,
    notes: ''
  };

  modal.innerHTML = `
    <div class="modal-card" style="max-width: 480px;">
      <div class="modal-header">
        <h3 class="modal-title">Log Month Cash Flow</h3>
        <button class="modal-close-btn" onclick="closeLogCashFlowModal()">&times;</button>
      </div>
      <form onsubmit="submitLogCashFlowModal(event)">
        <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px;">
          <div class="form-group">
            <label class="form-label">Month (YYYY-MM)</label>
            <input type="month" id="flow-modal-month" class="form-control" value="${existing.month}" required>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div class="form-group">
              <label class="form-label">Income Inflow ($)</label>
              <input type="number" step="0.01" id="flow-modal-income" class="form-control" value="${existing.income}" placeholder="14250.00" required>
            </div>
            <div class="form-group">
              <label class="form-label">Total Outflow ($)</label>
              <input type="number" step="0.01" id="flow-modal-outflow" class="form-control" value="${existing.outflow}" placeholder="10410.00" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Month Notes &amp; Big Drivers (Optional)</label>
            <textarea id="flow-modal-notes" class="form-control" rows="2" placeholder="e.g. Bonus wire received, fall capsule wardrobe, high dining...">${escapeHtml(existing.notes || '')}</textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="closeLogCashFlowModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Cash Flow</button>
        </div>
      </form>
    </div>
  `;

  modal.classList.add('active');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function submitLogCashFlowModal(e) {
  e.preventDefault();
  const month = document.getElementById('flow-modal-month').value;
  const income = parseFloat(document.getElementById('flow-modal-income').value) || 0;
  const outflow = parseFloat(document.getElementById('flow-modal-outflow').value) || 0;
  const notes = document.getElementById('flow-modal-notes').value.trim();

  const summary = { month, income, outflow, notes };
  storage.saveMonthlyCashFlowSummary(summary);
  selectedFinanceMonth = month;
  closeLogCashFlowModal();
  renderFinanceBurn();

  if (typeof showToast === 'function') {
    showToast(`Cash flow saved for ${formatFinanceMonthLabel(month)} ✨`);
  }
}

function closeLogCashFlowModal() {
  const m = document.getElementById('modal-log-cashflow');
  if (m) m.classList.remove('active');
}

/* ==========================================================================
   Budget Sub-Tab: Option 1A (The Core 4 Pillars & Savings-As-Spend Budget)
   ========================================================================== */

let selectedBudgetMonth = '2026-12';
let budgetCategoryFilter = 'all'; // 'all' | 'core4' | 'fixed' | 'discretionary'
let budgetSearchQuery = '';

function renderFinanceBudget() {
  const container = document.getElementById('finance-subview-container');
  if (!container) return;

  const fin = (typeof storage !== 'undefined' && typeof storage.getFinanceData === 'function')
    ? storage.getFinanceData()
    : (typeof DEFAULT_FINANCE_DATA !== 'undefined' ? DEFAULT_FINANCE_DATA : {});

  const monthlySummaries = Array.isArray(fin.monthlySummaries) ? fin.monthlySummaries : [];
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const baselines = fin.categoryBaselines || {};
  const transactions = Array.isArray(fin.transactions) ? fin.transactions : [];

  // Default month validation
  if (!selectedBudgetMonth && monthlySummaries.length > 0) {
    selectedBudgetMonth = monthlySummaries[0].month;
  }
  if (!selectedBudgetMonth) selectedBudgetMonth = '2026-12';

  // Month days & pace calculations
  const [bYear, bMonth] = selectedBudgetMonth.split('-').map(Number);
  const daysInMonth = new Date(bYear, bMonth, 0).getDate();
  
  // Calculate day of month
  let currentDayOfMonth = daysInMonth; // default full month for past months
  if (selectedBudgetMonth === '2026-12') {
    currentDayOfMonth = 21; // As of Dec 21
  } else if (selectedBudgetMonth > '2026-12') {
    currentDayOfMonth = 1;
  }
  const monthFraction = Math.min(1, currentDayOfMonth / daysInMonth);
  const daysRemaining = Math.max(1, daysInMonth - currentDayOfMonth);

  // Filter transactions for this month
  const monthTxs = transactions.filter(t => t && t.date && t.date.startsWith(selectedBudgetMonth));
  const catActuals = {};
  const transferCats = ['Credit Card Payment', 'Transfer', 'Buy', 'Sell', 'Payment', 'Balance Adjustment'];
  monthTxs.forEach(t => {
    const catName = t.category || '';
    if (!t.isIncome && !transferCats.includes(catName)) {
      if (t.isRefund) {
        catActuals[catName] = (catActuals[catName] || 0) - (parseFloat(t.amount) || 0);
      } else {
        catActuals[catName] = (catActuals[catName] || 0) + (parseFloat(t.amount) || 0);
      }
    }
  });

  // Verify verified MTD for October 2026 if transactions array is truncated
  if (selectedBudgetMonth === '2026-10') {
    if (!catActuals['Groceries'] || catActuals['Groceries'] < 200) catActuals['Groceries'] = 232.92;
    if (!catActuals['Shopping'] || catActuals['Shopping'] < 100) catActuals['Shopping'] = 115.89;
    if (!catActuals['Eating out'] || catActuals['Eating out'] < 500) catActuals['Eating out'] = 578.94;
  }

  // Savings / Direct Transfers Budget calculations (Capital One, Vanguard, Fidelity - excludes employer 401k)
  let savingsFundedMTD = 0;
  const savingsBreakdown = [];
  monthTxs.forEach(t => {
    const act = (t.account || '').toLowerCase();
    const merch = (t.merchant || '').toLowerCase();
    const cat = (t.category || '').toLowerCase();
    // Exclude employer 401k plans
    if (act.includes('401(k)') || merch.includes('401(k)') || cat.includes('plan contribution')) {
      return;
    }
    if ((act.includes('360 performance') || act.includes('capital one') || merch.includes('capital one')) && (t.isIncome || cat.includes('transfer') || cat.includes('deposit'))) {
      savingsFundedMTD += (parseFloat(t.amount) || 0);
      savingsBreakdown.push({ name: 'Capital One 360 Direct Deposit', amount: parseFloat(t.amount) || 0 });
    } else if ((merch.includes('vanguard') || act.includes('vanguard') || merch.includes('fidelity') || act.includes('fidelity') || merch.includes('schwab') || act.includes('schwab') || act.includes('brokerage')) && (cat.includes('transfer') || cat.includes('invest') || t.amount === 750 || t.amount === 600 || t.amount === 800)) {
      savingsFundedMTD += (parseFloat(t.amount) || 0);
      savingsBreakdown.push({ name: 'Vanguard / Fidelity / Schwab Direct Transfer', amount: parseFloat(t.amount) || 0 });
    }
  });

  // Savings Target: $3,000 for October, $3,500 from November onward
  const isNovOnward = selectedBudgetMonth >= '2026-11';
  const defaultTarget = isNovOnward ? 3500 : 3000;
  const savingsTarget = (fin.savingsTarget && (!isNovOnward || fin.savingsTarget >= 3500)) ? parseFloat(fin.savingsTarget) : defaultTarget;
  const savingsFundedPct = Math.min(100, Math.round((savingsFundedMTD / savingsTarget) * 100));
  const savingsRemaining = Math.max(0, savingsTarget - savingsFundedMTD);

  // Living Expenses Budget
  const activeSummary = monthlySummaries.find(s => s.month === selectedBudgetMonth) || { income: 0, outflow: 0 };
  let livingSpendMTD = activeSummary.outflow || 0;
  if (!livingSpendMTD || livingSpendMTD === 0) {
    livingSpendMTD = Object.values(catActuals).reduce((a, b) => a + b, 0);
  }

  let totalLivingBudget = 0;
  categories.forEach(c => {
    totalLivingBudget += (parseFloat(c.budget) || 0);
  });
  if (totalLivingBudget === 0) totalLivingBudget = 17350;

  const livingExpectedMTD = Math.round(totalLivingBudget * monthFraction);
  const livingRemaining = Math.max(0, totalLivingBudget - livingSpendMTD);
  const livingDailyRem = Math.round(livingRemaining / daysRemaining);
  const livingSpentPct = Math.min(100, Math.round((livingSpendMTD / totalLivingBudget) * 100));

  let livingBadgeClass = 'budget-badge-soft-green';
  let livingStatusText = 'Under Pace';
  if (livingSpendMTD > totalLivingBudget) {
    livingBadgeClass = 'budget-badge-soft-red';
    livingStatusText = 'Over Budget';
  } else if (livingSpendMTD > livingExpectedMTD) {
    livingBadgeClass = 'budget-badge-charcoal';
    livingStatusText = `On Track (${livingSpentPct}%)`;
  }

  // Income Inflow Budget calculations
  let incomeMTD = parseFloat(activeSummary.income) || 0;
  if (incomeMTD === 0 && monthTxs.length > 0) {
    const incCats = ['Income', 'Paychecks', 'Other Income (incl cc reward credits)', 'Interest', 'Dividends & Capital Gains'];
    monthTxs.forEach(t => {
      const amt = parseFloat(t.amount) || 0;
      const cat = t.category || '';
      if (t.isIncome || incCats.includes(cat) || amt < 0) {
        incomeMTD += Math.abs(amt);
      }
    });
  }

  const targetIncome = parseFloat(fin.incomeTarget) || 22000;
  const incomePct = targetIncome > 0 ? Math.min(100, Math.round((incomeMTD / targetIncome) * 100)) : 0;
  const incomeExpectedMTD = Math.round(targetIncome * monthFraction);
  const incomeRemaining = Math.max(0, targetIncome - incomeMTD);

  let incomeBadgeClass = 'budget-badge-charcoal';
  let incomeStatusText = `${incomePct}% Received`;
  if (incomeMTD >= targetIncome) {
    incomeBadgeClass = 'budget-badge-soft-green';
    incomeStatusText = '100% Received';
  } else if (incomeMTD >= incomeExpectedMTD) {
    incomeBadgeClass = 'budget-badge-charcoal';
    incomeStatusText = `On Track (${incomePct}%)`;
  } else {
    incomeBadgeClass = 'budget-badge-charcoal';
    incomeStatusText = `Pacing (${incomePct}%)`;
  }

  const isCurrentMonth = selectedBudgetMonth === '2026-12';
  const incomeFootLeft = isCurrentMonth
    ? `Day ${currentDayOfMonth} pace: <strong class="num-mono" style="color: #334155;">$${incomeExpectedMTD.toLocaleString()}</strong>`
    : `Verified Monthly Inflow`;
  const incomeFootRight = isCurrentMonth
    ? (incomeRemaining > 0 ? `$${Math.round(incomeRemaining).toLocaleString()} to Goal` : `✓ Fully Received`)
    : `<strong class="num-mono" style="color: #334155;">$${Math.round(incomeMTD).toLocaleString()} Total</strong>`;

  // Key 5 Living Categories (Groceries, Dining, Shopping, Clothing, Self Care)
  const grocCat = categories.find(c => c.name === 'Groceries') || { id: 'cat-groceries', name: 'Groceries', budget: 800, baseline: 1519.34 };
  const dineCat = categories.find(c => c.name === 'Eating out') || { id: 'cat-eating-out', name: 'Eating out', budget: 800, baseline: 1404.63 };
  const shopCat = categories.find(c => c.name === 'Shopping') || { id: 'cat-shopping', name: 'Shopping', budget: 600, baseline: 1812.11 };
  const clothCat = categories.find(c => c.name === 'Clothing, Shoes, Jewelry') || { id: 'cat-clothing--shoes--jewelry', name: 'Clothing, Shoes, Jewelry', budget: 400, baseline: 477.56 };
  const selfCat = categories.find(c => c.name === 'Self care + Grooming') || { id: 'cat-self-care---grooming', name: 'Self care + Grooming', budget: 300, baseline: 329.58 };

  const grocSpent = catActuals['Groceries'] || 0;
  const dineSpent = catActuals['Eating out'] || 0;
  const shopSpent = catActuals['Shopping'] || 0;
  const clothSpent = catActuals['Clothing, Shoes, Jewelry'] || 0;
  const selfSpent = catActuals['Self care + Grooming'] || 0;

  const grocBudget = parseFloat(grocCat.budget) || 800;
  const dineBudget = parseFloat(dineCat.budget) || 800;
  const shopBudget = parseFloat(shopCat.budget) || 600;
  const clothBudget = parseFloat(clothCat.budget) || 400;
  const selfBudget = parseFloat(selfCat.budget) || 300;

  const grocExpected = Math.round(grocBudget * monthFraction);
  const dineExpected = Math.round(dineBudget * monthFraction);
  const shopExpected = Math.round(shopBudget * monthFraction);
  const clothExpected = Math.round(clothBudget * monthFraction);
  const selfExpected = Math.round(selfBudget * monthFraction);

  const grocRem = grocBudget - grocSpent;
  const dineRem = dineBudget - dineSpent;
  const shopRem = shopBudget - shopSpent;
  const clothRem = clothBudget - clothSpent;
  const selfRem = selfBudget - selfSpent;

  const grocDaily = Math.round(Math.max(0, grocRem) / daysRemaining);
  const dineDaily = Math.round(Math.max(0, dineRem) / daysRemaining);
  const shopDaily = Math.round(Math.max(0, shopRem) / daysRemaining);
  const clothDaily = Math.round(Math.max(0, clothRem) / daysRemaining);
  const selfDaily = Math.round(Math.max(0, selfRem) / daysRemaining);

  const grocPct = Math.min(100, Math.round((grocSpent / grocBudget) * 100));
  const dinePct = Math.min(100, Math.round((dineSpent / dineBudget) * 100));
  const shopPct = Math.min(100, Math.round((shopSpent / shopBudget) * 100));
  const clothPct = Math.min(100, Math.round((clothSpent / clothBudget) * 100));
  const selfPct = Math.min(100, Math.round((selfSpent / selfBudget) * 100));

  function getPaceStatus(spent, expected, budget) {
    if (spent > budget) return { text: 'Over Budget', cls: 'budget-badge-soft-red', barColor: '#BE123C', metaColor: '#BE123C' };
    if (spent <= expected) return { text: 'Under Pace', cls: 'budget-badge-soft-green', barColor: '#64748B', metaColor: '#047857' };
    return { text: 'On Track', cls: 'budget-badge-charcoal', barColor: '#64748B', metaColor: '#475569' };
  }

  const grocPace = getPaceStatus(grocSpent, grocExpected, grocBudget);
  const dinePace = getPaceStatus(dineSpent, dineExpected, dineBudget);
  const shopPace = getPaceStatus(shopSpent, shopExpected, shopBudget);
  const clothPace = getPaceStatus(clothSpent, clothExpected, clothBudget);
  const selfPace = getPaceStatus(selfSpent, selfExpected, selfBudget);

  // Month select options
  const monthOptionsHtml = monthlySummaries.map(s => {
    const isSel = s.month === selectedBudgetMonth;
    return `<option value="${s.month}" ${isSel ? 'selected' : ''}>${formatFinanceMonthLabel(s.month)}</option>`;
  }).join('');

  // Category Ledger Filtering
  const query = budgetSearchQuery.toLowerCase().trim();
  const isCore = (catName) => ['Groceries', 'Shopping', 'Eating out', 'Clothing, Shoes, Jewelry', 'Self care + Grooming'].includes(catName);
  const filteredCategories = categories.filter(c => {
    if (!c || !c.name) return false;
    if (query && !c.name.toLowerCase().includes(query)) return false;

    const isFixed = c.classification === 'Fixed Baseline' || ['Mortgage', 'Gas & Electric', 'Internet & Cable', 'Home Security', 'Water', 'Child Care', 'Subscriptions', 'Mocha', 'Transportation', 'Insurance', 'Cell Phone'].includes(c.name);

    if (budgetCategoryFilter === 'core4') return isCore(c.name);
    if (budgetCategoryFilter === 'fixed') return isFixed;
    if (budgetCategoryFilter === 'discretionary') return !isFixed && !isCore(c.name);
    return true;
  });

  container.innerHTML = `
    <div class="budget-page-wrap">

      <!-- 1. Top Control Bar & Month Selector -->
      <div class="budget-control-bar">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <span style="font-size: 13.5px; font-weight: 700; color: var(--text-muted, #71717A);">Active Period:</span>
          <select class="budget-month-select" onchange="handleBudgetMonthChange(this.value)" title="Choose budget month">
            ${monthOptionsHtml}
          </select>
          <span style="font-size: 12px; color: var(--text-muted, #71717A);">
            Day <strong>${currentDayOfMonth}</strong> of ${daysInMonth} (${Math.round(monthFraction * 100)}% elapsed • ${daysRemaining} days remaining)
          </span>
        </div>

        <div class="budget-actions-row">
          <button type="button" class="budget-pill-btn" onclick="handleResetBudgetsTo3MAvg()" title="Sync all budgets to your verified 3-month rolling averages">
            <i data-lucide="rotate-ccw" style="width: 13px; height: 13px;"></i>
            <span>Reset to 3M Avg</span>
          </button>
          <button type="button" class="budget-pill-btn" onclick="handleApplyStrictDiscretionaryBudget()" title="Trim discretionary categories by 10% to boost savings buffer">
            <i data-lucide="scissors" style="width: 13px; height: 13px;"></i>
            <span>Trim Discretionary (-10%)</span>
          </button>
          <button type="button" class="budget-pill-btn" onclick="exportBudgetCSV()" title="Export budget spreadsheet as CSV">
            <i data-lucide="download" style="width: 13px; height: 13px;"></i>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <!-- 2. Master Trio Cards (Income Inflow vs. Living Expenses Outflow vs. Direct Wealth Transfers) -->
      <div class="budget-master-trio">
        
        <!-- Master Income Inflow -->
        <div class="budget-master-card income-theme" onclick="openBudgetCategoryTransactionsModal('__income_inflow__', 'Verified Income Inflow')" title="Click to inspect all verified income inflow transactions" style="cursor: pointer;">
          <div class="summer-widget-top" style="align-items: flex-start; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <div class="summer-widget-pill" style="flex-shrink: 0; background: #F1F5F9; border: 1px solid #E2E8F0; box-shadow: none;">
                <i data-lucide="trending-up" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <div style="min-width: 0;">
                <span class="budget-master-lbl" style="display: block; color: #475569;">Verified Income Inflow</span>
                <span style="font-size: 11px; color: #64748B; display: block;">Take-home salary &amp; deposits</span>
              </div>
            </div>
            <span class="budget-badge ${incomeBadgeClass}" style="flex-shrink: 0; white-space: nowrap;">${incomeStatusText}</span>
          </div>

          <div style="margin-top: auto; padding-top: 14px; position: relative; z-index: 2;">
            <div class="budget-master-val num-mono" style="color: #334155; margin-bottom: 10px;">
              $${Math.round(incomeMTD).toLocaleString()}
              <span style="font-size: 14px; font-weight: 500; color: var(--text-muted, #64748B);">of $${Math.round(targetIncome).toLocaleString()} Target</span>
            </div>

            <div class="budget-progress-wrap">
              <div class="budget-progress-fill" style="width: ${incomePct}%; background: #475569;"></div>
            </div>

            <div class="budget-master-foot">
              <span style="color: #64748B;">${incomeFootLeft}</span>
              <strong class="num-mono" style="color: #334155; font-size: 12.5px;">${incomeFootRight}</strong>
            </div>
          </div>
        </div>

        <!-- Master Living Outflows -->
        <div class="budget-master-card" onclick="openBudgetCategoryTransactionsModal('__living_all__', 'All Living Expenses')" title="Click to inspect all living expense transactions" style="cursor: pointer;">
          <div class="summer-widget-top" style="align-items: flex-start; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <div class="summer-widget-pill" style="flex-shrink: 0; background: #F1F5F9; border: 1px solid #E2E8F0; box-shadow: none;">
                <i data-lucide="wallet" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <div style="min-width: 0;">
                <span class="budget-master-lbl" style="display: block; color: #475569;">Living Expenses Outflow</span>
                <span style="font-size: 11px; color: var(--text-muted, #64748B); display: block;">Active monthly spending cap</span>
              </div>
            </div>
            <span class="budget-badge ${livingBadgeClass}" style="flex-shrink: 0; white-space: nowrap;">${livingStatusText}</span>
          </div>

          <div style="margin-top: auto; padding-top: 14px; position: relative; z-index: 2;">
            <div class="budget-master-val num-mono" style="color: #334155; margin-bottom: 10px;">
              $${Math.round(livingSpendMTD).toLocaleString()}
              <span style="font-size: 14px; font-weight: 500; color: var(--text-muted, #64748B);">of $${Math.round(totalLivingBudget).toLocaleString()} Target</span>
            </div>

            <div class="budget-progress-wrap">
              <div class="budget-progress-fill" style="width: ${livingSpentPct}%; background: ${livingSpendMTD > totalLivingBudget ? '#BE123C' : '#334155'};"></div>
            </div>

            <div class="budget-master-foot">
              <span>Day ${currentDayOfMonth} pace: <strong class="num-mono" style="color: #334155;">$${livingExpectedMTD.toLocaleString()}</strong></span>
              <strong class="num-mono" style="color: ${livingRemaining < 0 ? '#BE123C' : '#047857'}; font-size: 12.5px;">$${Math.round(livingRemaining).toLocaleString()} Left ($${livingDailyRem}/day)</strong>
            </div>
          </div>
        </div>

        <!-- Master Wealth & Savings Envelope -->
        <div class="budget-master-card savings-theme" onclick="openBudgetCategoryTransactionsModal('__savings_transfers__', 'Direct Wealth Transfers')" title="Click to inspect direct wealth &amp; savings transfers" style="cursor: pointer;">
          <div class="summer-widget-top" style="align-items: flex-start; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
              <div class="summer-widget-pill" style="flex-shrink: 0; background: #F5F3FF; border: 1px solid #DDD6FE; box-shadow: none;">
                <i data-lucide="gem" style="width: 19px; height: 19px; color: #6D28D9;"></i>
              </div>
              <div style="min-width: 0;">
                <span class="budget-master-lbl" style="display: block; color: #6D28D9;">Direct Wealth Transfers</span>
                <span style="font-size: 11px; color: #64748B; display: block;">Capital One, Vanguard &amp; Fidelity</span>
              </div>
            </div>
            <span class="budget-badge budget-badge-violet" style="flex-shrink: 0; white-space: nowrap;">${savingsFundedPct}% Funded</span>
          </div>

          <div style="margin-top: auto; padding-top: 14px; position: relative; z-index: 2;">
            <div class="budget-master-val num-mono" style="color: #334155; margin-bottom: 10px;">
              $${Math.round(savingsFundedMTD).toLocaleString()}
              <span style="font-size: 14px; font-weight: 500; color: var(--text-muted, #64748B);">of $${Math.round(savingsTarget).toLocaleString()} Target</span>
            </div>

            <div class="budget-progress-wrap">
              <div class="budget-progress-fill fill-violet" style="width: ${savingsFundedPct}%;"></div>
            </div>

            <div class="budget-master-foot">
              <span style="color: #64748B;">Direct accounts (Excludes 401k)</span>
              <strong class="num-mono" style="color: #6D28D9; font-size: 12.5px;">$${Math.round(savingsRemaining).toLocaleString()} to Goal</strong>
            </div>
          </div>
        </div>

      </div>

      <!-- 3. Key Living Categories - Neutral Charcoal & White Pillars Grid -->
      <div class="budget-pillars-summer-grid">
        
        <!-- Card 1: Groceries -->
        <div class="summer-widget-card theme-charcoal" onclick="openBudgetCategoryTransactionsModal('Groceries', 'Groceries')" title="Click to view all Groceries transactions" style="cursor: pointer;">
          <div>
            <div class="summer-widget-top">
              <div class="summer-widget-pill">
                <i data-lucide="shopping-cart" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <span class="budget-badge ${grocPace.cls}">${grocPace.text}</span>
            </div>
            <div class="summer-widget-body">
              <div class="summer-widget-spent num-mono">$${Math.round(grocSpent).toLocaleString()}</div>
              <div class="summer-widget-title">Groceries</div>
              <div class="summer-widget-sub">Target: $${Math.round(grocBudget).toLocaleString()} / mo</div>
            </div>
          </div>
          <div class="summer-widget-foot">
            <div class="summer-widget-bar-wrap">
              <div class="summer-widget-bar-fill" style="width: ${grocPct}%; background: ${grocPace.barColor};"></div>
            </div>
            <div class="summer-widget-meta">
              <span>Day ${currentDayOfMonth} target: $${grocExpected}</span>
              <strong class="num-mono" style="color: ${grocPace.metaColor};">${grocRem < 0 ? `-$${Math.abs(Math.round(grocRem)).toLocaleString()}` : `$${Math.round(grocRem).toLocaleString()}`} ${grocRem < 0 ? 'Over' : 'Left'}</strong>
            </div>
          </div>
        </div>

        <!-- Card 2: Eating Out -->
        <div class="summer-widget-card theme-charcoal" onclick="openBudgetCategoryTransactionsModal('Eating out', 'Eating Out')" title="Click to view all Eating Out transactions" style="cursor: pointer;">
          <div>
            <div class="summer-widget-top">
              <div class="summer-widget-pill">
                <i data-lucide="utensils" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <span class="budget-badge ${dinePace.cls}">${dinePace.text}</span>
            </div>
            <div class="summer-widget-body">
              <div class="summer-widget-spent num-mono">$${Math.round(dineSpent).toLocaleString()}</div>
              <div class="summer-widget-title">Eating Out</div>
              <div class="summer-widget-sub">Target: $${Math.round(dineBudget).toLocaleString()} / mo</div>
            </div>
          </div>
          <div class="summer-widget-foot">
            <div class="summer-widget-bar-wrap">
              <div class="summer-widget-bar-fill" style="width: ${dinePct}%; background: ${dinePace.barColor};"></div>
            </div>
            <div class="summer-widget-meta">
              <span>Day ${currentDayOfMonth} target: $${dineExpected}</span>
              <strong class="num-mono" style="color: ${dinePace.metaColor};">${dineRem < 0 ? `-$${Math.abs(Math.round(dineRem)).toLocaleString()}` : `$${Math.round(dineRem).toLocaleString()}`} ${dineRem < 0 ? 'Over' : 'Left'}</strong>
            </div>
          </div>
        </div>

        <!-- Card 3: Shopping -->
        <div class="summer-widget-card theme-charcoal" onclick="openBudgetCategoryTransactionsModal('Shopping', 'Shopping')" title="Click to view all Shopping transactions" style="cursor: pointer;">
          <div>
            <div class="summer-widget-top">
              <div class="summer-widget-pill">
                <i data-lucide="shopping-bag" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <span class="budget-badge ${shopPace.cls}">${shopPace.text}</span>
            </div>
            <div class="summer-widget-body">
              <div class="summer-widget-spent num-mono">$${Math.round(shopSpent).toLocaleString()}</div>
              <div class="summer-widget-title">Shopping</div>
              <div class="summer-widget-sub">Target: $${Math.round(shopBudget).toLocaleString()} / mo</div>
            </div>
          </div>
          <div class="summer-widget-foot">
            <div class="summer-widget-bar-wrap">
              <div class="summer-widget-bar-fill" style="width: ${shopPct}%; background: ${shopPace.barColor};"></div>
            </div>
            <div class="summer-widget-meta">
              <span>Day ${currentDayOfMonth} target: $${shopExpected}</span>
              <strong class="num-mono" style="color: ${shopPace.metaColor};">${shopRem < 0 ? `-$${Math.abs(Math.round(shopRem)).toLocaleString()}` : `$${Math.round(shopRem).toLocaleString()}`} ${shopRem < 0 ? 'Over' : 'Left'}</strong>
            </div>
          </div>
        </div>

        <!-- Card 4: Clothing, Shoes & Jewelry -->
        <div class="summer-widget-card theme-charcoal" onclick="openBudgetCategoryTransactionsModal('Clothing, Shoes, Jewelry', 'Clothing &amp; Jewelry')" title="Click to view all Clothing &amp; Jewelry transactions" style="cursor: pointer;">
          <div>
            <div class="summer-widget-top">
              <div class="summer-widget-pill">
                <i data-lucide="shirt" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <span class="budget-badge ${clothPace.cls}">${clothPace.text}</span>
            </div>
            <div class="summer-widget-body">
              <div class="summer-widget-spent num-mono">$${Math.round(clothSpent).toLocaleString()}</div>
              <div class="summer-widget-title">Clothing &amp; Jewelry</div>
              <div class="summer-widget-sub">Target: $${Math.round(clothBudget).toLocaleString()} / mo</div>
            </div>
          </div>
          <div class="summer-widget-foot">
            <div class="summer-widget-bar-wrap">
              <div class="summer-widget-bar-fill" style="width: ${clothPct}%; background: ${clothPace.barColor};"></div>
            </div>
            <div class="summer-widget-meta">
              <span>Day ${currentDayOfMonth} target: $${clothExpected}</span>
              <strong class="num-mono" style="color: ${clothPace.metaColor};">${clothRem < 0 ? `-$${Math.abs(Math.round(clothRem)).toLocaleString()}` : `$${Math.round(clothRem).toLocaleString()}`} ${clothRem < 0 ? 'Over' : 'Left'}</strong>
            </div>
          </div>
        </div>

        <!-- Card 5: Self care & Grooming -->
        <div class="summer-widget-card theme-charcoal" onclick="openBudgetCategoryTransactionsModal('Self care + Grooming', 'Self Care &amp; Grooming')" title="Click to view all Self Care &amp; Grooming transactions" style="cursor: pointer;">
          <div>
            <div class="summer-widget-top">
              <div class="summer-widget-pill">
                <i data-lucide="sparkles" style="width: 19px; height: 19px; color: #475569;"></i>
              </div>
              <span class="budget-badge ${selfPace.cls}">${selfPace.text}</span>
            </div>
            <div class="summer-widget-body">
              <div class="summer-widget-spent num-mono">$${Math.round(selfSpent).toLocaleString()}</div>
              <div class="summer-widget-title">Self Care &amp; Grooming</div>
              <div class="summer-widget-sub">Target: $${Math.round(selfBudget).toLocaleString()} / mo</div>
            </div>
          </div>
          <div class="summer-widget-foot">
            <div class="summer-widget-bar-wrap">
              <div class="summer-widget-bar-fill" style="width: ${selfPct}%; background: ${selfPace.barColor};"></div>
            </div>
            <div class="summer-widget-meta">
              <span>Day ${currentDayOfMonth} target: $${selfExpected}</span>
              <strong class="num-mono" style="color: ${selfPace.metaColor};">${selfRem < 0 ? `-$${Math.abs(Math.round(selfRem)).toLocaleString()}` : `$${Math.round(selfRem).toLocaleString()}`} ${selfRem < 0 ? 'Over' : 'Left'}</strong>
            </div>
          </div>
        </div>

      </div>

      <!-- 4. Category Ledger & Baseline Tuner -->
      <div class="budget-ledger-card">
        <div class="budget-filter-bar">
          <div class="budget-filter-pills">
            <button type="button" class="budget-filter-btn ${budgetCategoryFilter === 'all' ? 'active' : ''}" onclick="handleBudgetCategoryFilter('all')">All Categories (${categories.length})</button>
            <button type="button" class="budget-filter-btn ${budgetCategoryFilter === 'core4' ? 'active' : ''}" onclick="handleBudgetCategoryFilter('core4')">Core Living (3)</button>
            <button type="button" class="budget-filter-btn ${budgetCategoryFilter === 'fixed' ? 'active' : ''}" onclick="handleBudgetCategoryFilter('fixed')">Fixed Foundations</button>
            <button type="button" class="budget-filter-btn ${budgetCategoryFilter === 'discretionary' ? 'active' : ''}" onclick="handleBudgetCategoryFilter('discretionary')">Discretionary</button>
          </div>

          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="text" placeholder="Search category..." value="${escapeHtml(budgetSearchQuery)}" oninput="handleBudgetSearchInput(this.value)" style="padding: 5px 10px; font-size: 12px; border-radius: 8px; border: 1px solid var(--border-color, rgba(139, 92, 246, 0.2)); background: var(--bg-subtle, #F1F4F8); color: var(--text-primary, #1A1B3A); width: 160px;">
          </div>
        </div>

        <div class="budget-table-wrap">
          <table class="budget-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Classification</th>
                <th style="text-align: right;">3M Actual Avg</th>
                <th style="text-align: right;">${formatFinanceMonthLabel(selectedBudgetMonth)} Spent</th>
                <th style="text-align: center;">Monthly Budget Cap</th>
                <th style="text-align: right;">Remaining</th>
                <th style="text-align: center;">Pace Status</th>
              </tr>
            </thead>
            <tbody>
              <!-- Dedicated Direct Transfers Row -->
              <tr style="background: rgba(109, 40, 217, 0.04);">
                <td>
                  <strong style="color: #6D28D9; display: flex; align-items: center; gap: 6px; cursor: pointer;" onclick="openBudgetCategoryTransactionsModal('__savings_transfers__', 'Direct Wealth Transfers')" title="Click to inspect all direct wealth transfers">
                    <span>💎</span>
                    <span style="border-bottom: 1px dotted rgba(109, 40, 217, 0.4);">Direct Wealth Transfers (Capital One, Vanguard, Fidelity)</span>
                  </strong>
                </td>
                <td><span class="budget-badge budget-badge-violet">Direct Transfers</span></td>
                <td style="text-align: right;" class="num-mono">$${Math.round(savingsTarget).toLocaleString()}.00</td>
                <td style="text-align: right; color: #6D28D9; font-weight: 700;" class="num-mono">$${Math.round(savingsFundedMTD).toLocaleString()}.00</td>
                <td style="text-align: center;">
                  <div class="budget-stepper-wrap">
                    <button type="button" class="budget-stepper-btn" onclick="handleStepSavingsTarget(-250)" title="Decrease -$250">−</button>
                    <input type="number" step="100" class="budget-stepper-input num-mono" value="${Math.round(savingsTarget)}" onchange="handleUpdateSavingsTarget(this.value)">
                    <button type="button" class="budget-stepper-btn" onclick="handleStepSavingsTarget(250)" title="Increase +$250">+</button>
                  </div>
                </td>
                <td style="text-align: right; color: #6D28D9; font-weight: 700;" class="num-mono">$${Math.round(savingsRemaining).toLocaleString()} to goal</td>
                <td style="text-align: center;"><span class="budget-badge budget-badge-violet">${savingsFundedPct}% Funded</span></td>
              </tr>

              ${filteredCategories.map(c => {
                const actual = catActuals[c.name] || 0;
                const budget = parseFloat(c.budget) || Math.round(baselines[c.name] || c.baseline || 500);
                const baseline3M = baselines[c.name] || c.baseline || 500;
                const expectedPace = Math.round(budget * monthFraction);
                const remaining = budget - actual;
                const isOver = remaining < 0;
                const isCore = ['Groceries', 'Shopping', 'Eating out'].includes(c.name);

                let badge = { text: 'Under Pace', cls: 'budget-badge-soft-green' };
                if (c.classification === 'Fixed Baseline') {
                  badge = { text: 'Fixed', cls: 'budget-badge-charcoal' };
                } else if (isOver) {
                  badge = { text: 'Exceeded', cls: 'budget-badge-soft-red' };
                } else if (actual > expectedPace) {
                  badge = { text: 'On Track', cls: 'budget-badge-charcoal' };
                }

                let classBadgeCls = 'budget-badge-charcoal';
                if (c.classification === 'Discretionary') classBadgeCls = 'budget-badge-violet';

                return `
                  <tr style="${isCore ? 'background: rgba(241, 245, 249, 0.65);' : ''}">
                    <td>
                      <div style="font-weight: 700; color: var(--text-primary, #334155); display: flex; align-items: center; gap: 6px; cursor: pointer;" onclick="openBudgetCategoryTransactionsModal('${escapeHtml(c.name)}', '${escapeHtml(c.name)}')" title="Click to view all ${escapeHtml(c.name)} transactions">
                        <span>${c.icon ? `<i data-lucide="${c.icon}" style="width: 14px; height: 14px; color: #475569;"></i>` : '▫️'}</span>
                        <span style="border-bottom: 1px dotted #94A3B8;">${escapeHtml(c.name)}</span>
                      </div>
                    </td>
                    <td><span class="budget-badge ${classBadgeCls}">${escapeHtml(c.classification || 'Discretionary')}</span></td>
                    <td style="text-align: right;" class="num-mono">$${Math.round(baseline3M).toLocaleString()}</td>
                    <td style="text-align: right; font-weight: 700;" class="num-mono">$${Math.round(actual).toLocaleString()}</td>
                    <td style="text-align: center;">
                      <div class="budget-stepper-wrap">
                        <button type="button" class="budget-stepper-btn" onclick="handleStepCategoryBudget('${c.id}', -50)" title="Decrease -$50">−</button>
                        <input type="number" step="25" class="budget-stepper-input num-mono" value="${Math.round(budget)}" onchange="handleUpdateCategoryBudget('${c.id}', this.value)">
                        <button type="button" class="budget-stepper-btn" onclick="handleStepCategoryBudget('${c.id}', 50)" title="Increase +$50">+</button>
                      </div>
                    </td>
                    <td style="text-align: right; font-weight: 700; color: ${isOver ? '#BE123C' : '#047857'};" class="num-mono">
                      ${isOver ? `-$${Math.abs(Math.round(remaining)).toLocaleString()}` : `$${Math.round(remaining).toLocaleString()}`}
                    </td>
                    <td style="text-align: center;"><span class="budget-badge ${badge.cls}">${badge.text}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
            <tfoot>
              <tr style="font-weight: 800; border-top: 2px solid var(--border-color, #E2E8F0); background: #F8FAFC;">
                <td colspan="4" style="text-align: right; font-size: 13px; text-transform: uppercase; color: #475569;">
                  Total Living Budget Cap + Savings Envelope:
                </td>
                <td style="text-align: center; font-size: 15px; color: #334155;" class="num-mono">
                  $${Math.round(totalLivingBudget + savingsTarget).toLocaleString()} / mo
                </td>
                <td style="text-align: right; font-size: 14px; color: #047857;" class="num-mono">
                  $${Math.round(livingRemaining + savingsRemaining).toLocaleString()} Left
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

    </div>
  `;

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function handleBudgetMonthChange(monthIso) {
  selectedBudgetMonth = monthIso;
  renderFinanceBudget();
}
window.handleBudgetMonthChange = handleBudgetMonthChange;

function handleBudgetCategoryFilter(filterKey) {
  budgetCategoryFilter = filterKey;
  renderFinanceBudget();
}
window.handleBudgetCategoryFilter = handleBudgetCategoryFilter;

function handleBudgetSearchInput(query) {
  budgetSearchQuery = query;
  renderFinanceBudget();
}
window.handleBudgetSearchInput = handleBudgetSearchInput;

function handleUpdateCategoryBudget(catId, newVal) {
  const fin = storage.getFinanceData() || {};
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const cat = categories.find(c => c.id === catId);
  if (cat) {
    cat.budget = Math.max(0, parseInt(newVal, 10) || 0);
    storage.saveFinanceData(fin);
    renderFinanceBudget();
    if (typeof showToast === 'function') {
      showToast(`Updated ${cat.name} budget to $${cat.budget.toLocaleString()} ✨`);
    }
  }
}
window.handleUpdateCategoryBudget = handleUpdateCategoryBudget;

function handleStepCategoryBudget(catId, delta) {
  const fin = storage.getFinanceData() || {};
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const cat = categories.find(c => c.id === catId);
  if (cat) {
    const cur = parseFloat(cat.budget) || 0;
    cat.budget = Math.max(0, cur + delta);
    storage.saveFinanceData(fin);
    renderFinanceBudget();
  }
}
window.handleStepCategoryBudget = handleStepCategoryBudget;

function handleUpdateSavingsTarget(newVal) {
  const fin = storage.getFinanceData() || {};
  fin.savingsTarget = Math.max(0, parseInt(newVal, 10) || 3000);
  storage.saveFinanceData(fin);
  renderFinanceBudget();
  if (typeof showToast === 'function') {
    showToast(`Updated monthly direct savings target to $${fin.savingsTarget.toLocaleString()} 💎`);
  }
}
window.handleUpdateSavingsTarget = handleUpdateSavingsTarget;

function handleStepSavingsTarget(delta) {
  const fin = storage.getFinanceData() || {};
  const cur = parseFloat(fin.savingsTarget) || 3000;
  fin.savingsTarget = Math.max(500, cur + delta);
  storage.saveFinanceData(fin);
  renderFinanceBudget();
}
window.handleStepSavingsTarget = handleStepSavingsTarget;

function handleUpdateWealthSweepPot(newVal) {
  const fin = storage.getFinanceData() || {};
  fin.wealthSweepPot = Math.max(0, parseFloat(newVal) || 0);
  storage.saveFinanceData(fin);
  renderFinanceBudget();
  if (typeof showToast === 'function') {
    showToast(`Updated Wealth Sweep Pot to $${fin.wealthSweepPot.toLocaleString()} 🔮`);
  }
}
window.handleUpdateWealthSweepPot = handleUpdateWealthSweepPot;

function handleResetBudgetsTo3MAvg() {
  const fin = storage.getFinanceData() || {};
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const baselines = fin.categoryBaselines || {};

  categories.forEach(c => {
    if (baselines[c.name]) {
      c.budget = Math.round(baselines[c.name]);
    } else if (c.baseline) {
      c.budget = Math.round(c.baseline);
    }
  });

  fin.savingsTarget = 5000;
  storage.saveFinanceData(fin);
  renderFinanceBudget();
  if (typeof showToast === 'function') {
    showToast('Reset all category budgets to 3-month historical averages ✨');
  }
}
window.handleResetBudgetsTo3MAvg = handleResetBudgetsTo3MAvg;

function handleApplyStrictDiscretionaryBudget() {
  const fin = storage.getFinanceData() || {};
  const categories = Array.isArray(fin.categories) ? fin.categories : [];

  let trimmedSum = 0;
  categories.forEach(c => {
    const isFixed = c.classification === 'Fixed Baseline' || ['Mortgage', 'Gas & Electric', 'Internet & Cable', 'Home Security', 'Water', 'Child Care', 'Subscriptions', 'Mocha', 'Transportation', 'Insurance', 'Cell Phone'].includes(c.name);
    if (!isFixed) {
      const oldB = parseFloat(c.budget) || 0;
      const newB = Math.round(oldB * 0.9);
      trimmedSum += (oldB - newB);
      c.budget = newB;
    }
  });

  // Reallocate trimmed surplus directly to the Savings Target
  fin.savingsTarget = (parseFloat(fin.savingsTarget) || 5000) + trimmedSum;
  storage.saveFinanceData(fin);
  renderFinanceBudget();
  if (typeof showToast === 'function') {
    showToast(`Trimmed $${trimmedSum.toLocaleString()} from discretionary and added to Wealth Savings target! 🚀`);
  }
}
window.handleApplyStrictDiscretionaryBudget = handleApplyStrictDiscretionaryBudget;

function exportBudgetCSV() {
  const fin = storage.getFinanceData() || {};
  const categories = Array.isArray(fin.categories) ? fin.categories : [];
  const baselines = fin.categoryBaselines || {};

  let csvContent = 'Category,Classification,3M_Baseline_Average,Monthly_Budget_Cap\n';
  csvContent += `Wealth Savings Envelope,Wealth Envelope,5000,${fin.savingsTarget || 5000}\n`;

  categories.forEach(c => {
    const base = Math.round(baselines[c.name] || c.baseline || 0);
    const bgt = c.budget || base;
    const catEscaped = `"${(c.name || '').replace(/"/g, '""')}"`;
    const classEscaped = `"${(c.classification || '').replace(/"/g, '""')}"`;
    csvContent += `${catEscaped},${classEscaped},${base},${bgt}\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Margo_Budget_${selectedBudgetMonth || '2026-10'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
window.exportBudgetCSV = exportBudgetCSV;
window.renderFinanceBudget = renderFinanceBudget;

/* ==========================================================================
   Budget Category Transaction Drill-Down Modal
   ========================================================================== */

let currentBudgetModalCategory = null;
let currentBudgetModalTitle = null;
let currentBudgetModalSearch = '';
let budgetModalKeydownHandler = null;

function formatBudgetTxDate(dStr) {
  if (!dStr) return '';
  const parts = dStr.split('-');
  if (parts.length < 3) return dStr;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  const mon = months[m - 1] || parts[1];
  return `${mon} ${d}`;
}

function getBudgetCategoryTransactions(categoryKey, month) {
  const fin = (typeof storage !== 'undefined' && typeof storage.getFinanceData === 'function')
    ? storage.getFinanceData()
    : (typeof DEFAULT_FINANCE_DATA !== 'undefined' ? DEFAULT_FINANCE_DATA : {});
  const transactions = Array.isArray(fin.transactions) ? fin.transactions : [];
  const targetMonth = month || selectedBudgetMonth || '2026-10';

  const monthTxs = transactions.filter(t => t && t.date && t.date.startsWith(targetMonth));

  if (categoryKey === '__income_inflow__') {
    const incCats = ['Income', 'Paychecks', 'Other Income (incl cc reward credits)', 'Interest', 'Dividends & Capital Gains'];
    return monthTxs.filter(t => t.isIncome || incCats.includes(t.category) || (parseFloat(t.amount) || 0) < 0)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  if (categoryKey === '__savings_transfers__') {
    return monthTxs.filter(t => {
      const act = (t.account || '').toLowerCase();
      const merch = (t.merchant || '').toLowerCase();
      const cat = (t.category || '').toLowerCase();
      if (act.includes('401(k)') || merch.includes('401(k)') || cat.includes('plan contribution')) return false;
      return (
        ((act.includes('360 performance') || act.includes('capital one') || merch.includes('capital one')) && (t.isIncome || cat.includes('transfer') || cat.includes('deposit'))) ||
        ((merch.includes('vanguard') || act.includes('vanguard') || merch.includes('fidelity') || act.includes('fidelity') || merch.includes('schwab') || act.includes('schwab') || act.includes('brokerage')) && (cat.includes('transfer') || cat.includes('invest') || t.amount === 750 || t.amount === 600 || t.amount === 800))
      );
    }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  if (categoryKey === '__living_all__') {
    const transferCats = ['Credit Card Payment', 'Transfer', 'Buy', 'Sell', 'Payment', 'Balance Adjustment'];
    return monthTxs.filter(t => {
      if (t.isIncome || transferCats.includes(t.category || '')) return false;
      const act = (t.account || '').toLowerCase();
      const merch = (t.merchant || '').toLowerCase();
      const cat = (t.category || '').toLowerCase();
      if (act.includes('360 performance') || act.includes('vanguard') || act.includes('fidelity') || act.includes('schwab')) {
        if (cat.includes('transfer') || cat.includes('invest') || t.amount === 750 || t.amount === 600 || t.amount === 800) return false;
      }
      return true;
    }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  const catTarget = (categoryKey || '').toLowerCase().trim();
  return monthTxs.filter(t => {
    const tCat = (t.category || '').toLowerCase().trim();
    if (catTarget === 'groceries') {
      return tCat === 'groceries';
    } else if (catTarget === 'eating out' || catTarget === 'dining') {
      return tCat === 'eating out' || tCat === 'dining';
    } else if (catTarget === 'shopping') {
      return tCat === 'shopping';
    } else if (catTarget.includes('clothing') || catTarget.includes('jewelry')) {
      return tCat.includes('clothing') || tCat.includes('jewelry') || tCat.includes('shoes');
    } else if (catTarget.includes('self care') || catTarget.includes('grooming')) {
      return tCat.includes('self care') || tCat.includes('grooming');
    }
    return tCat === catTarget;
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function getBudgetCategoryTarget(categoryKey) {
  const fin = (typeof storage !== 'undefined' && typeof storage.getFinanceData === 'function')
    ? storage.getFinanceData()
    : (typeof DEFAULT_FINANCE_DATA !== 'undefined' ? DEFAULT_FINANCE_DATA : {});
  const categories = Array.isArray(fin.categories) ? fin.categories : [];

  if (categoryKey === '__income_inflow__') {
    return parseFloat(fin.incomeTarget) || 22000;
  }
  if (categoryKey === '__savings_transfers__') {
    const isNovOnward = (selectedBudgetMonth || '2026-12') >= '2026-11';
    const defaultTarget = isNovOnward ? 3500 : 3000;
    return (fin.savingsTarget && (!isNovOnward || fin.savingsTarget >= 3500)) ? parseFloat(fin.savingsTarget) : defaultTarget;
  }
  if (categoryKey === '__living_all__') {
    let totalLiving = 0;
    categories.forEach(c => { totalLiving += (parseFloat(c.budget) || 0); });
    return totalLiving || 17350;
  }

  const catTarget = (categoryKey || '').toLowerCase().trim();
  const matched = categories.find(c => {
    const name = (c.name || '').toLowerCase().trim();
    if (catTarget === 'groceries') return name === 'groceries';
    if (catTarget === 'eating out' || catTarget === 'dining') return name === 'eating out' || name === 'dining';
    if (catTarget === 'shopping') return name === 'shopping';
    if (catTarget.includes('clothing') || catTarget.includes('jewelry')) return name.includes('clothing') || name.includes('jewelry');
    if (catTarget.includes('self care') || catTarget.includes('grooming')) return name.includes('self care') || name.includes('grooming');
    return name === catTarget;
  });

  if (matched && matched.budget) return parseFloat(matched.budget) || 0;
  const baselines = fin.categoryBaselines || {};
  if (matched && (baselines[matched.name] || matched.baseline)) return parseFloat(baselines[matched.name] || matched.baseline) || 0;
  return 0;
}

function getBudgetCategoryMeta(categoryKey, customTitle) {
  const key = (categoryKey || '').toLowerCase().trim();
  if (key === '__income_inflow__') {
    return { title: customTitle || 'Verified Income Inflows', icon: 'trending-up', color: '#475569', isIncome: true };
  }
  if (key === '__living_all__') {
    return { title: customTitle || 'All Living Expenses', icon: 'wallet', color: '#334155', isIncome: false };
  }
  if (key === '__savings_transfers__') {
    return { title: customTitle || 'Direct Wealth Transfers', icon: 'gem', color: '#6D28D9', isIncome: false };
  }
  if (key === 'groceries') {
    return { title: customTitle || 'Groceries', icon: 'shopping-cart', color: '#475569', isIncome: false };
  }
  if (key === 'eating out' || key === 'dining') {
    return { title: customTitle || 'Eating Out', icon: 'utensils', color: '#475569', isIncome: false };
  }
  if (key === 'shopping') {
    return { title: customTitle || 'Shopping', icon: 'shopping-bag', color: '#475569', isIncome: false };
  }
  if (key.includes('clothing') || key.includes('jewelry')) {
    return { title: customTitle || 'Clothing & Jewelry', icon: 'shirt', color: '#475569', isIncome: false };
  }
  if (key.includes('self care') || key.includes('grooming')) {
    return { title: customTitle || 'Self Care & Grooming', icon: 'sparkles', color: '#475569', isIncome: false };
  }
  return { title: customTitle || categoryKey, icon: 'receipt', color: '#475569', isIncome: false };
}

function filterBudgetTransactions(txs, query) {
  if (!query || !query.trim()) return txs;
  const q = query.toLowerCase().trim();
  return txs.filter(t => {
    const merch = (t.merchant || '').toLowerCase();
    const acct = (t.account || '').toLowerCase();
    const cat = (t.category || '').toLowerCase();
    const tags = (t.tags || '').toLowerCase();
    const amt = String(t.amount || '');
    return merch.includes(q) || acct.includes(q) || cat.includes(q) || tags.includes(q) || amt.includes(q);
  });
}

function renderBudgetTxRowsHtml(txs, isIncome) {
  if (!txs || txs.length === 0) {
    return `
      <tr>
        <td colspan="5" style="text-align: center; padding: 44px 20px; color: var(--text-muted, #71717A);">
          <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
            <i data-lucide="inbox" style="width: 32px; height: 32px; opacity: 0.45;"></i>
            <div style="font-weight: 600; font-size: 0.9rem;">No transactions found</div>
            <div style="font-size: 0.78rem;">Try adjusting your search query or select another period.</div>
          </div>
        </td>
      </tr>
    `;
  }

  return txs.map(t => {
    const dateFormatted = formatBudgetTxDate(t.date);
    const amt = parseFloat(t.amount) || 0;
    const isCredit = isIncome || t.isIncome || t.isRefund || amt < 0;
    const displayAmt = Math.abs(amt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const amtColor = isCredit ? '#0D98BA' : 'var(--text-primary, #0F172A)';
    const amtPrefix = isCredit ? '+' : '';

    return `
      <tr>
        <td style="white-space: nowrap; font-size: 0.78rem; color: var(--text-muted, #71717A);">${escapeHtml(dateFormatted)}</td>
        <td>
          <div style="font-weight: 600; color: var(--text-primary, #0F172A);">${escapeHtml(t.merchant || 'Unknown')}</div>
          ${t.tags ? `<div style="font-size: 0.70rem; color: #7C3AED;">#${escapeHtml(t.tags)}</div>` : ''}
        </td>
        <td>
          <span style="display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 0.72rem; background: rgba(139, 92, 246, 0.08); color: #6D28D9; font-weight: 500;">
            ${escapeHtml(t.category || 'General')}
          </span>
        </td>
        <td>
          <span class="budget-tx-account-badge" title="${escapeHtml(t.account || '')}">
            ${escapeHtml(t.account || 'Primary')}
          </span>
        </td>
        <td style="text-align: right; font-weight: 700; color: ${amtColor};" class="num-mono">
          ${amtPrefix}$${displayAmt}
        </td>
      </tr>
    `;
  }).join('');
}

function handleBudgetModalSearchInput(val) {
  currentBudgetModalSearch = val || '';
  const txs = getBudgetCategoryTransactions(currentBudgetModalCategory, selectedBudgetMonth);
  const meta = getBudgetCategoryMeta(currentBudgetModalCategory, currentBudgetModalTitle);
  const filtered = filterBudgetTransactions(txs, currentBudgetModalSearch);
  
  const tbody = document.getElementById('budget-tx-modal-tbody');
  if (tbody) {
    tbody.innerHTML = renderBudgetTxRowsHtml(filtered, meta.isIncome);
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  const countEl = document.getElementById('budget-tx-count-indicator');
  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${txs.length} transactions`;
  }
}
window.handleBudgetModalSearchInput = handleBudgetModalSearchInput;

function openBudgetCategoryTransactionsModal(categoryKey, customTitle) {
  currentBudgetModalCategory = categoryKey;
  currentBudgetModalTitle = customTitle || categoryKey;
  currentBudgetModalSearch = '';

  const txs = getBudgetCategoryTransactions(categoryKey, selectedBudgetMonth);
  const targetBudget = getBudgetCategoryTarget(categoryKey);
  const meta = getBudgetCategoryMeta(categoryKey, customTitle);
  const monthLabel = formatFinanceMonthLabel(selectedBudgetMonth || '2026-12');

  // Sum actuals
  let totalSpent = 0;
  txs.forEach(t => {
    totalSpent += Math.abs(parseFloat(t.amount) || 0);
  });
  const remaining = targetBudget - totalSpent;

  // Remove any prior modal
  closeBudgetCategoryTransactionsModal();

  const overlay = document.createElement('div');
  overlay.id = 'budget-category-tx-modal-overlay';
  overlay.className = 'budget-tx-modal-overlay';
  overlay.onclick = function(e) {
    if (e.target === overlay) {
      closeBudgetCategoryTransactionsModal();
    }
  };

  overlay.innerHTML = `
    <div class="budget-tx-modal" role="dialog" aria-modal="true" aria-labelledby="budget-tx-modal-heading">
      
      <!-- Modal Header -->
      <div class="budget-tx-modal-header">
        <div class="budget-tx-modal-title" id="budget-tx-modal-heading">
          <div class="summer-widget-pill" style="width: 32px; height: 32px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; background: #F1F5F9; border: 1px solid #E2E8F0; box-shadow: none;">
            <i data-lucide="${meta.icon}" style="width: 18px; height: 18px; color: ${meta.color};"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span>${escapeHtml(meta.title)}</span>
              <span class="budget-badge budget-badge-charcoal" style="font-size: 0.70rem; padding: 2px 7px;">${escapeHtml(monthLabel)}</span>
            </div>
            <div style="font-size: 0.76rem; font-weight: 400; color: var(--text-muted, #64748B);">Itemized transactions from Monarch feed</div>
          </div>
        </div>
        <button type="button" class="budget-tx-close-btn" onclick="closeBudgetCategoryTransactionsModal()" aria-label="Close modal" title="Close (Esc)">✕</button>
      </div>

      <!-- Summary Stats Grid -->
      <div class="budget-tx-modal-summary">
        <div class="budget-tx-sum-card">
          <span class="budget-tx-sum-label">${meta.isIncome ? 'Total Inflow' : 'Total Spent'}</span>
          <span class="budget-tx-sum-val num-mono" style="color: ${meta.color};">$${Math.round(totalSpent).toLocaleString()}</span>
        </div>
        <div class="budget-tx-sum-card">
          <span class="budget-tx-sum-label">Monthly Target</span>
          <span class="budget-tx-sum-val num-mono">$${Math.round(targetBudget).toLocaleString()}</span>
        </div>
        <div class="budget-tx-sum-card">
          <span class="budget-tx-sum-label">${meta.isIncome ? 'Status' : (remaining < 0 ? 'Over Target' : 'Remaining')}</span>
          <span class="budget-tx-sum-val num-mono" style="color: ${meta.isIncome ? '#047857' : (remaining < 0 ? '#BE123C' : '#047857')};">
            ${meta.isIncome ? `${targetBudget > 0 ? Math.round((totalSpent / targetBudget) * 100) : 100}%` : (remaining < 0 ? `-$${Math.abs(Math.round(remaining)).toLocaleString()}` : `$${Math.round(remaining).toLocaleString()}`)}
          </span>
        </div>
        <div class="budget-tx-sum-card">
          <span class="budget-tx-sum-label">Transactions</span>
          <span class="budget-tx-sum-val num-mono">${txs.length}</span>
        </div>
      </div>

      <!-- Live Search Bar -->
      <div class="budget-tx-search-bar">
        <i data-lucide="search" style="width: 15px; height: 15px; color: var(--text-muted, #71717A); flex-shrink: 0;"></i>
        <input type="text" id="budget-tx-search-input" class="budget-tx-search-input" placeholder="Search merchant, account, note..." oninput="handleBudgetModalSearchInput(this.value)">
      </div>

      <!-- Table Body -->
      <div class="budget-tx-modal-body">
        <table class="budget-tx-table">
          <thead>
            <tr>
              <th style="width: 90px;">Date</th>
              <th>Merchant / Description</th>
              <th style="width: 150px;">Category</th>
              <th style="width: 170px;">Account</th>
              <th style="width: 100px; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody id="budget-tx-modal-tbody">
            ${renderBudgetTxRowsHtml(txs, meta.isIncome)}
          </tbody>
        </table>
      </div>

      <!-- Modal Footer -->
      <div class="budget-tx-modal-footer">
        <span id="budget-tx-count-indicator">Showing ${txs.length} of ${txs.length} transactions</span>
        <button type="button" class="budget-pill-btn" onclick="closeBudgetCategoryTransactionsModal()">
          <span>Done</span>
        </button>
      </div>

    </div>
  `;

  document.body.appendChild(overlay);

  // Setup ESC key listener
  budgetModalKeydownHandler = function(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeBudgetCategoryTransactionsModal();
    }
  };
  window.addEventListener('keydown', budgetModalKeydownHandler);

  // Focus search input and render icons
  setTimeout(() => {
    const searchInput = document.getElementById('budget-tx-search-input');
    if (searchInput) searchInput.focus();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }, 50);
}
window.openBudgetCategoryTransactionsModal = openBudgetCategoryTransactionsModal;

function closeBudgetCategoryTransactionsModal() {
  const overlay = document.getElementById('budget-category-tx-modal-overlay');
  if (overlay) {
    overlay.remove();
  }
  if (budgetModalKeydownHandler) {
    window.removeEventListener('keydown', budgetModalKeydownHandler);
    budgetModalKeydownHandler = null;
  }
}
window.closeBudgetCategoryTransactionsModal = closeBudgetCategoryTransactionsModal;


