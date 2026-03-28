// ============================================================
// EVERYTHING IS FINE: An Introduction to Incident Response & Team Decisions
// ============================================================

// === GAME STATE ===
const state = {
  teamName: '',
  currentRound: 0,
  scores: { revenue: 60, trust: 60, morale: 60 },
  choices: [],
  choiceLabels: [],
  investigationComplete: false,
  roundPhase: 'investigate',
};

// === BOOT SEQUENCE LINES ===
const BOOT_LINES = [
  'SHOPPSTER OPERATIONS CONSOLE v3.0',
  '> Connecting to monitoring...',
  '> Storefront: ONLINE',
  '> Checkout: ONLINE',
  '> Payments: ONLINE',
  '> Inventory: ONLINE',
  '',
  '> TEAM {TEAM} — ONLINE',
  '> STATUS: ALERT INCOMING',
  '',
  '[ PRESS ANY KEY OR WAIT TO CONTINUE ]',
];

// === ROUND DATA ===
const ROUNDS = [
  // ===== ROUND 1: Checkout Is Failing =====
  {
    roundNum: 1,
    header: 'ROUND 1',
    title: 'Checkout Is Failing',
    situation: "Checkout error rate just crossed 5%. Multiple merchants reporting failed orders. Find the source.",
    investigationType: 'dashboard',
    investigationPrompt: 'INVESTIGATE: Click each service tab to find which one is causing the problem.',
    lesson: "The service throwing errors isn't always the broken service. Checkout is failing, but inventory is the cause. In incidents, follow the dependency chain — the symptom is downstream, the cause is upstream.",
    discussion: "Why might a service be 'slow' without returning any errors? What's the difference between a service that's down and one that's degraded?",
    choices: [
      {
        label: 'A',
        title: 'Add a timeout to checkout\'s inventory calls (2s max)',
        desc: 'If inventory doesn\'t respond in 2 seconds, skip the stock check and let the order through. Some orders might oversell but checkout stops failing.',
        consequence: "Checkout recovers immediately. A few orders might oversell on popular items, but the sale keeps running. Containment first — you can reconcile inventory later.",
        scores: { revenue: 10, trust: 5, morale: 5 },
      },
      {
        label: 'B',
        title: 'Restart the inventory service',
        desc: 'Maybe it\'s a memory leak or stuck connections. Restart and see if it recovers.',
        consequence: "Inventory restarts. Latency drops for about 5 minutes, then climbs right back. The underlying problem is still there — you just delayed it.",
        scores: { revenue: 0, trust: 0, morale: -5 },
      },
      {
        label: 'C',
        title: 'Scale up inventory — add more instances',
        desc: 'More capacity should handle the load. Spin up 3 more inventory pods.',
        consequence: "More inventory instances means more connections competing for the same database pool. Connection pool utilization goes from 98% to 100%. The problem gets worse, not better.",
        scores: { revenue: -10, trust: -5, morale: -10 },
      },
    ],
  },

  // ===== ROUND 2: Trace the Cause =====
  {
    roundNum: 2,
    header: 'ROUND 2',
    title: 'Trace the Cause',
    situation: "Checkout is stable for now, but inventory latency is still elevated. Something changed. Find out what.",
    investigationType: 'logs',
    investigationPrompt: 'INVESTIGATE: Read the logs. Select the 3 entries that explain why inventory is slow, then submit.',
    lesson: "The change that causes an incident often happened hours or days before the incident starts. It's not always the most recent deploy — sometimes it's a latent bug that only triggers under specific conditions like high traffic. Check what changed recently, even if it seemed fine at the time.",
    discussion: "The config change was deployed at 2:30 PM and worked fine for hours. The incident didn't start until 7 PM when traffic spiked. How would you find a problem like this if you only looked at 'what changed in the last 30 minutes'?",
    choices: [
      {
        label: 'A',
        title: 'Roll back deploy #2847 — disable batch stock validation',
        desc: 'Undo the config change. We know it\'s the cause. Batch validation goes back to the old per-item method.',
        consequence: "Connection pool utilization drops from 98% to 40% within minutes. Inventory latency returns to normal. The batch validation feature is off, but checkout works.",
        scores: { revenue: 10, trust: 5, morale: 10 },
      },
      {
        label: 'B',
        title: 'Increase the database connection pool limit from 50 to 200',
        desc: 'More connections means the pool won\'t fill up, even with batch queries.',
        consequence: "Pool utilization drops to 25%, but the batch queries are still running at 4 seconds each. The database starts struggling with 200 concurrent connections — query latency creeps up for everything, not just inventory.",
        scores: { revenue: 0, trust: 0, morale: -5 },
      },
      {
        label: 'C',
        title: 'Reduce traffic by enabling a checkout queue',
        desc: 'Rate-limit how many checkouts can happen simultaneously. Fewer concurrent orders = less pressure on inventory.',
        consequence: "Checkout now has a waiting room. Customers see 'Please wait, high demand...' while their cart times out. Merchants are losing sales by design. You're throttling paying customers instead of fixing the underlying problem.",
        scores: { revenue: -20, trust: -10, morale: -5 },
      },
    ],
  },

  // ===== ROUND 3: The Bad Deploy =====
  {
    roundNum: 3,
    header: 'ROUND 3',
    title: 'The Bad Deploy',
    situation: "Another engineer pushed a 'fix' 10 minutes ago. Checkout errors just spiked again — worse than before. Three deploys went out in the last 2 hours. One of them made things worse.",
    investigationType: 'deploy',
    investigationPrompt: 'INVESTIGATE: Examine the deploy timeline and error rate graph. Click the deploy that caused the spike.',
    lesson: "Well-intentioned fixes during an incident can make things worse. When errors spike after a deploy, correlate timing first: which change went out right before the spike? Roll back first, investigate later. You can always re-deploy a corrected version.",
    discussion: "Someone tried to help and made it worse. How do you handle that without making them feel terrible? This is where blameless culture matters.",
    choices: [
      {
        label: 'A',
        title: 'Roll back deploy #2853 immediately',
        desc: 'Undo the batch size increase. Errors correlated directly with this deploy.',
        consequence: "Error rate drops from 32% back to 8% within 2 minutes. The underlying issue is still there, but at least it's not getting worse. Your team can focus on a proper fix.",
        scores: { revenue: 5, trust: 5, morale: 10 },
      },
      {
        label: 'B',
        title: 'Try to fix the batch size to a smaller value',
        desc: 'The idea was right, the number was just too high. Push a new deploy with a smaller batch size.',
        consequence: "The new deploy takes 15 minutes to write, test, and ship. During those 15 minutes, errors stay at 32%. It works, but you burned 15 minutes of a live sale trying to fix a fix.",
        scores: { revenue: -10, trust: -5, morale: -5 },
      },
      {
        label: 'C',
        title: 'Roll back ALL three deploys to be safe',
        desc: 'Not sure which one caused it. Roll back everything from the last 2 hours.',
        consequence: "Rolling back deploy #2851 (the timeout increase) means checkout goes back to the shorter timeout — which will cause MORE failures. Rolling back #2852 removes monitoring you need. The shotgun approach creates new problems.",
        scores: { revenue: -15, trust: -5, morale: -15 },
      },
    ],
  },

  // ===== ROUND 4: Payment Provider Down =====
  {
    roundNum: 4,
    header: 'ROUND 4',
    title: 'Payment Provider Down',
    situation: "Inventory issues are stabilizing. Then your payment processor's status page goes red. Card transactions are failing. This isn't your code — their system is down.",
    investigationType: 'thirdparty',
    investigationPrompt: 'INVESTIGATE: Assess the situation. Check at least 3 sources before deciding.',
    lesson: "When an external dependency goes down, you cannot fix it. Your options are: wait, switch, or work around. Each has trade-offs you can only evaluate with data. How long do their outages usually last? What alternatives do you have? What's the customer impact of each option? Check the data before deciding.",
    discussion: "You depend on systems you don't control. How do you prepare for something you can't prevent? What would you want to have in place BEFORE this happens?",
    choices: [
      {
        label: 'A',
        title: 'Enable the transaction retry queue',
        desc: 'Let customers place orders now. Queue the payment. Retry when the provider recovers. Customers see "Payment processing — confirmation shortly."',
        consequence: "Orders keep flowing for all payment methods. When the provider recovers 40 minutes later, 94% of charges go through. The 6% that fail need manual follow-up, but the sale wasn't interrupted.",
        scores: { revenue: 10, trust: 5, morale: 5 },
      },
      {
        label: 'B',
        title: 'Switch to the backup payment provider',
        desc: 'Activate the secondary provider. Credit/debit works immediately. Digital wallet users (25%) see an error.',
        consequence: "Credit card checkouts resume in 5 minutes. But 25% of customers using digital wallets can't pay. Some switch to card, some leave. You saved most of the revenue but lost the wallet segment.",
        scores: { revenue: 0, trust: -5, morale: 0 },
      },
      {
        label: 'C',
        title: 'Wait for the provider to recover',
        desc: 'Their status page says investigating. Could be 15 minutes. Put up a banner and wait.',
        consequence: "15 minutes pass. Then 30. Then 45. The outage lasts 55 minutes. Zero orders completed during that time. The merchant lost their peak hour.",
        scores: { revenue: -20, trust: -15, morale: -10 },
      },
    ],
  },

  // ===== ROUND 5: The Fix =====
  {
    roundNum: 5,
    header: 'ROUND 5',
    title: 'The Fix',
    situation: "Payment provider is back. The immediate fires are out. But the root cause — the inventory connection pool issue — is still there. Traffic is still elevated. You need a real fix.",
    investigationType: 'diagram',
    investigationPrompt: 'REVIEW THE SYSTEM: Study the failure cascade, then select your fix approach.',
    lesson: "In an incident, 'good enough now' often beats 'perfect later.' But once the bleeding stops, take the time to fix it properly. The options here aren't about speed — they're about which trade-offs you're comfortable with.",
    discussion: "Two of these options are reasonable — there's no single 'right' answer. What made you choose the one you did? What risk were you most worried about?",
    choices: [
      {
        label: 'A',
        title: 'Rewrite batch validation to use smaller queries',
        desc: 'Break the big query into pages of 20 items. Each query is fast, releases the connection quickly. 25 minutes to implement.',
        consequence: "The paginated queries work. Each one takes 50ms instead of 4 seconds. Connection pool drops to 30% utilization. Batch validation is back online and working properly.",
        scores: { revenue: 5, trust: 10, morale: 10 },
      },
      {
        label: 'B',
        title: 'Add a connection pool timeout (500ms max hold)',
        desc: 'Force-close any connection held longer than 500ms. Prevents pool exhaustion. 10 minutes to deploy.',
        consequence: "Pool exhaustion stops. But batch queries get killed mid-execution — some stock checks return incomplete results. A few orders have wrong availability shown. Fast fix, but imprecise.",
        scores: { revenue: 5, trust: 0, morale: 0 },
      },
      {
        label: 'C',
        title: 'Keep batch validation disabled, fix it next week',
        desc: 'The rollback is working. Don\'t touch it during an active incident. Fix it properly during business hours.',
        consequence: "Nothing breaks. The feature stays off. The sale finishes on the old per-item validation. Your team is relieved, but the batch validation feature remains broken until someone picks it up.",
        scores: { revenue: 0, trust: 5, morale: 5 },
      },
    ],
  },

  // ===== ROUND 6: The Edge Case =====
  {
    roundNum: 6,
    header: 'ROUND 6',
    title: 'The Edge Case',
    situation: "Things are stable for most merchants. But support has 12 tickets from shops where checkout is STILL failing. Something about these shops is different.",
    investigationType: 'edgecase',
    investigationPrompt: 'INVESTIGATE: Compare the working and broken shops. What configuration is causing the issue?',
    lesson: "Edge cases almost always come from combinations of features, not single features. Multi-currency alone is fine. Custom shipping alone is fine. But shipping calculator app + the timeout change = broken. When debugging, compare working vs. broken and look for what's DIFFERENT — especially combinations.",
    discussion: "Was it obvious which configuration was the problem? How do you approach debugging when the answer is a combination of things, not one thing?",
    choices: [
      {
        label: 'A',
        title: 'Contact app developers and disable shipping calc for affected shops',
        desc: 'Explain the timeout incompatibility. Disable the app. Affected shops fall back to standard shipping rates.',
        consequence: "Affected shops recover within minutes. App developers aren't thrilled but understand. They can update their timeout. All shops are now functional.",
        scores: { revenue: 5, trust: 10, morale: 5 },
      },
      {
        label: 'B',
        title: 'Revert the checkout timeout back to 10s for shops with shipping calc apps',
        desc: 'Create a per-shop config override. Shops with the app get the old timeout. Everyone else keeps the new one.',
        consequence: "Works, but you now have two different timeout configurations to maintain and test. Your team flags it as tech debt. Functional but fragile.",
        scores: { revenue: 0, trust: 5, morale: -5 },
      },
      {
        label: 'C',
        title: 'Revert the checkout timeout back to 10s for ALL shops',
        desc: 'Remove the timeout change entirely. It\'s causing more problems than it solves.',
        consequence: "This was your Round 1 fix. Reverting it means checkout starts failing for EVERYONE again, not just the 12 shops with the app issue. You just un-fixed the original problem.",
        scores: { revenue: -15, trust: -10, morale: -15 },
      },
    ],
  },

  // ===== ROUND 7: The Retrospective =====
  {
    roundNum: 7,
    header: 'ROUND 7',
    title: 'The Retrospective',
    situation: "Next morning. The incident is over. Your team is reviewing what happened.",
    investigationType: 'timeline',
    investigationPrompt: 'INVESTIGATE: Categorize each event as ROOT CAUSE, SYMPTOM, or RESPONSE.',
    lesson: "Separate what you can control from what you can't. Traffic spikes and third-party outages will happen — you build resilience for those. Config bugs and bad deploys are preventable — you build process for those. A good retro focuses action items on what's actually in your control.",
    discussion: "Of the two preventable causes — the untested config change and the bad deploy during the incident — which would you prioritize fixing first? Why?",
    choices: [
      {
        label: 'A',
        title: 'Write specific action items: load test config changes + freeze deploys during incidents',
        desc: 'Two clear, measurable process changes. Assign owners and deadlines.',
        consequence: "Two action items, two owners, two deadlines. Three months later, a similar traffic spike hits. The batch validation code was load tested this time. It holds. Deploy freeze during incidents is policy. No one pushes a 'fix' that makes things worse.",
        scores: { revenue: 10, trust: 10, morale: 10 },
      },
      {
        label: 'B',
        title: 'Focus on the config change — add load testing for inventory service changes',
        desc: 'The config change was the trigger. Catch that and the rest doesn\'t happen.',
        consequence: "Load testing catches the next batch validation bug before it ships. But without a deploy freeze policy, another engineer pushes an untested fix during the next incident. Same pattern, different trigger.",
        scores: { revenue: 5, trust: 5, morale: 5 },
      },
      {
        label: 'C',
        title: 'Schedule a longer retro for next week',
        desc: 'Team is tired. Quick summary now, deeper analysis when people are rested.',
        consequence: "Next week, two people are on vacation. The week after, priorities shifted. The retro never happens. Two months later, a similar cascade occurs. Someone says: 'Didn't this happen before?'",
        scores: { revenue: -5, trust: -10, morale: -5 },
      },
    ],
  },
];

// === LOG ENTRIES (Round 2 Investigation) ===
// ALL entries display at the same visual weight — no color coding by level
const LOG_ENTRIES = [
  { time: '14:32:07', source: 'deploy-bot',    text: 'Deploy #2847 completed: inventory-service config update — "enable batch stock validation for high-volume merchants"', isKey: true },
  { time: '17:45:12', source: 'inventory',      text: 'Connection pool stats: 38/50 active connections (76% utilization)', isKey: false },
  { time: '18:01:33', source: 'checkout',        text: 'Order #991204 completed successfully — 340ms total', isKey: false },
  { time: '18:30:15', source: 'storefront',      text: 'Product page cache refreshed for merchant threads-and-co — 12,847 products indexed', isKey: false },
  { time: '19:00:02', source: 'inventory',       text: 'Connection pool stats: 49/50 active connections (98% utilization)', isKey: true },
  { time: '19:00:44', source: 'inventory',       text: 'Query took 4,200ms: SELECT stock_level FROM inventory WHERE merchant_id = 7741 AND variant_id IN (batch of 200)', isKey: true },
  { time: '19:01:12', source: 'checkout',        text: 'Timeout waiting for inventory response: order #994501 — inventory call exceeded 10s', isKey: false },
  { time: '19:01:18', source: 'database',        text: 'Slow query log: 6 queries averaging 3,800ms on inventory_db — all batch SELECT operations', isKey: false },
  { time: '19:01:30', source: 'load-balancer',   text: 'Healthy backends for inventory-service: 4/4', isKey: false },
  { time: '19:02:01', source: 'checkout',        text: 'Order #994502 failed: upstream timeout — inventory-service', isKey: false },
];

// === DEPLOY DATA (Round 3 Investigation) ===
const DEPLOYS = [
  {
    id: '#2851',
    time: '17:15',
    title: 'Increase checkout request timeout from 10s to 30s',
    author: 'On-call engineer',
    correct: false,
    explanation: 'This was your fix from Round 1. Error rate stayed flat after this deploy — it helped.',
  },
  {
    id: '#2852',
    time: '18:45',
    title: 'Add connection pool monitoring metrics to inventory service',
    author: 'Observability team',
    correct: false,
    explanation: 'Just added logging. No functional change. Error rate stayed flat.',
  },
  {
    id: '#2853',
    time: '19:12',
    title: 'Fix: increase inventory batch size to reduce number of queries',
    author: 'Backend engineer',
    correct: true,
    explanation: 'Increasing batch size made each query even larger and slower. Connection pool hit 100%. Errors spiked from 8% to 32% immediately after this deploy.',
  },
];

// Error rate data points for the graph (time: 17:00 to 19:30)
const ERROR_RATE_DATA = [
  8, 8, 8, 8, 8, 8, 8, 8,    // 17:00-17:30: stable at 8%
  8, 7, 7, 7, 7, 7, 7, 8,    // 17:30-18:50: flat/slight improvement
  8, 32, 35, 33,              // 19:10-19:30: spike after deploy #2853
];

// === THIRD-PARTY SOURCES (Round 4 Investigation) ===
const THIRD_PARTY_SOURCES = [
  {
    id: 'provider-status',
    label: 'Payment Provider Status Page',
    icon: '&#9679;',
    content: 'MAJOR INCIDENT: Processing API returning errors for 15% of transactions. Investigating. No ETA. Updated 4 min ago.',
  },
  {
    id: 'error-dashboard',
    label: 'Your Checkout Error Dashboard',
    icon: '&#9632;',
    content: 'Checkout completion rate: dropped from 91% to 68%. Payment step failures: 31%. All other checkout steps normal.',
  },
  {
    id: 'provider-history',
    label: "Provider Incident History",
    icon: '&#9650;',
    content: 'Last 3 incidents: resolved in 22 min, 1 hr 10 min, and 3 hrs. Frequency: roughly once per quarter.',
  },
  {
    id: 'alt-payments',
    label: 'Alternative Payment Methods',
    icon: '&#9830;',
    content: "Secondary provider configured. Supports credit/debit cards only. Does NOT support digital wallets (used by ~25% of shoppers). Last tested in production: 6 weeks ago.",
  },
  {
    id: 'order-queue',
    label: 'Transaction Retry Queue',
    icon: '&#9733;',
    content: "Platform can queue failed transactions and retry when provider recovers. Historical retry success rate: 94%. Customers see 'Payment processing — confirmation shortly.' Average retry delay: 2-3 minutes.",
  },
];

// === SHOP DATA (Round 6 Investigation) ===
const SHOP_DATA = [
  {
    name: 'Threads & Co',
    theme: 'Custom',
    currency: 'USD',
    shipping: 'Standard',
    checkoutApps: 'None',
    status: 'working',
  },
  {
    name: 'GreenLeaf',
    theme: 'Default',
    currency: 'USD + EUR',
    shipping: 'Standard',
    checkoutApps: '1 (reviews widget)',
    status: 'working',
  },
  {
    name: 'Luxe Studio',
    theme: 'Custom',
    currency: 'USD + GBP + CAD',
    shipping: 'Custom rules',
    checkoutApps: '2 (shipping calc + tax calc)',
    status: 'broken',
  },
  {
    name: 'FitDirect',
    theme: 'Default',
    currency: 'USD + EUR + JPY',
    shipping: 'Custom rules',
    checkoutApps: '3 (shipping calc + loyalty + upsell)',
    status: 'broken',
  },
];

const EDGE_CASE_OPTIONS = [
  { id: 'plan', label: 'Pro or Enterprise plan', correct: false },
  { id: 'currency', label: 'Multi-currency enabled', correct: false },
  { id: 'shipping-calc', label: 'Custom shipping rules with shipping calculator app', correct: true },
  { id: 'theme', label: 'Custom theme', correct: false },
];

// === TIMELINE EVENTS (Round 7 Investigation) — 8 events ===
const TIMELINE_EVENTS = [
  { text: 'Inventory service config change deployed at 2:30 PM — enabled batch stock validation', correctTag: 'root-cause' },
  { text: 'Traffic increase from Threads & Co sale beginning at 6 PM', correctTag: 'root-cause' },
  { text: 'Inventory latency climbs to 9,800ms', correctTag: 'symptom' },
  { text: 'Database connection pool reaches 98% utilization', correctTag: 'symptom' },
  { text: 'Checkout error rate spikes to 8%', correctTag: 'symptom' },
  // Index 5: dynamic — team's R1 choice
  { text: null, correctTag: 'response', dynamic: 'r1' },
  { text: 'Deploy #2853 increases batch size, errors spike to 32%', correctTag: 'root-cause' },
  { text: 'Payment provider outage — card transactions failing', correctTag: 'root-cause' },
];

// === RATINGS ===
const RATINGS = [
  { min: 230, title: 'Chief Incident Officer', desc: "You investigated before acting, rolled back when needed, and made informed trade-offs at every step. Your team would follow you into the next incident." },
  { min: 190, title: 'Crisis Captain', desc: "Solid decisions overall. A few missteps, but you kept things from getting worse and your team intact." },
  { min: 150, title: 'Firefighter', desc: "You put out fires, but took some burns along the way. The good news: you learned what not to do next time." },
  { min: 0,   title: 'Chaos Agent', desc: "Rough night. But the best incident responders got there by surviving nights exactly like this." },
];

// === SKILLS LIST ===
const SKILLS = [
  'Reading Dashboards & Metrics',
  'Tracing Root Cause Through Logs',
  'Deploy Correlation & Rollback',
  'Third-Party Dependency Management',
  'Technical Trade-off Analysis',
  'Edge Case Investigation',
  'Blameless Retrospectives',
];

// ============================================================
// DOM REFERENCES
// ============================================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const screens = {
  landing: $('#landing-screen'),
  boot: $('#boot-screen'),
  game: $('#game-screen'),
  interlude: $('#interlude-screen'),
  end: $('#end-screen'),
};

// ============================================================
// SCREEN MANAGEMENT
// ============================================================
function showScreen(name) {
  // Trigger CRT flicker transition
  const transition = $('#screen-transition');
  transition.classList.remove('active');
  void transition.offsetWidth; // force reflow
  transition.classList.add('active');

  setTimeout(() => {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo(0, 0);
  }, 150);
}

// ============================================================
// BOOT SEQUENCE
// ============================================================
let bootTimeout = null;
let bootComplete = false;

function startBootSequence() {
  showScreen('boot');
  const bootText = $('#boot-text');
  const cursor = $('#boot-cursor');
  bootText.innerHTML = '';
  bootComplete = false;

  const lines = BOOT_LINES.map(l => l.replace('{TEAM}', state.teamName || 'ALPHA'));
  let lineIndex = 0;

  function showNextLine() {
    if (bootComplete) return;
    if (lineIndex >= lines.length) {
      bootComplete = true;
      setTimeout(() => {
        if (!bootComplete) return; // already skipped
        startRound(0);
      }, 1500);
      return;
    }

    const line = lines[lineIndex];
    const div = document.createElement('div');
    div.className = 'boot-line';
    div.textContent = line;
    bootText.appendChild(div);
    lineIndex++;

    bootTimeout = setTimeout(showNextLine, 700);
  }

  showNextLine();
}

function skipBoot() {
  bootComplete = true;
  if (bootTimeout) clearTimeout(bootTimeout);
  startRound(0);
}

// ============================================================
// SCORE MANAGEMENT
// ============================================================
function updateScoreDisplay(deltas) {
  const metrics = ['revenue', 'trust', 'morale'];
  metrics.forEach(m => {
    const val = Math.max(0, Math.min(100, state.scores[m]));
    state.scores[m] = val;

    const valueEl = $(`#${m}-value`);
    const barEl = $(`#${m}-bar`);
    const deltaEl = $(`#${m}-delta`);

    // Animate value
    valueEl.textContent = val;
    barEl.style.width = val + '%';

    // Low threshold warning
    if (val <= 30) {
      barEl.classList.add('low');
    } else {
      barEl.classList.remove('low');
    }

    // Show delta
    if (deltas && deltas[m] !== undefined && deltas[m] !== 0) {
      const d = deltas[m];
      deltaEl.textContent = (d > 0 ? '+' : '') + d;
      deltaEl.className = 'metric-delta ' + (d > 0 ? 'positive' : 'negative');
      setTimeout(() => { deltaEl.textContent = ''; deltaEl.className = 'metric-delta'; }, 2500);
    }
  });
}

function updateProgressDots() {
  const container = $('#progress-dots');
  container.innerHTML = '';
  for (let i = 0; i < 7; i++) {
    const dot = document.createElement('div');
    dot.className = 'progress-dot';
    if (i < state.currentRound) dot.classList.add('completed');
    if (i === state.currentRound) dot.classList.add('current');
    container.appendChild(dot);
  }
  $('#progress-label').textContent = `ROUND ${state.currentRound + 1}/7`;
}

// ============================================================
// ROUND RENDERING
// ============================================================
function startRound(roundIndex) {
  state.currentRound = roundIndex;
  state.investigationComplete = false;
  state.roundPhase = 'investigate';

  showScreen('game');
  updateScoreDisplay();
  updateProgressDots();
  $('#display-team-name').textContent = state.teamName || 'TEAM ALPHA';

  const round = ROUNDS[roundIndex];
  const content = $('#game-content');
  content.innerHTML = '';

  // Round header + title
  content.innerHTML = `
    <div class="round-header">${round.header}</div>
    <div class="round-title">"${round.title}"</div>
    <div class="situation-text">${round.situation}</div>
    <div id="investigation-area"></div>
    <div id="choices-area"></div>
    <div id="consequence-area"></div>
  `;

  renderInvestigation(round);
  renderChoicesLocked(round);
}

// ============================================================
// INVESTIGATION RENDERERS
// ============================================================
function renderInvestigation(round) {
  const area = $('#investigation-area');

  switch (round.investigationType) {
    case 'dashboard': renderDashboardInvestigation(area, round); break;
    case 'logs': renderLogInvestigation(area, round); break;
    case 'deploy': renderDeployInvestigation(area, round); break;
    case 'thirdparty': renderThirdPartyInvestigation(area, round); break;
    case 'diagram': renderDiagramInvestigation(area, round); break;
    case 'edgecase': renderEdgeCaseInvestigation(area, round); break;
    case 'timeline': renderTimelineInvestigation(area, round); break;
  }
}

// --- ROUND 1: Dashboard Tabs ---
function renderDashboardInvestigation(area, round) {
  const tabs = [
    { id: 'checkout', label: 'CHECKOUT', critical: false },
    { id: 'inventory', label: 'INVENTORY', critical: true },
    { id: 'storefront', label: 'STOREFRONT', critical: false },
  ];

  let clickedTabs = new Set();

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="dashboard-tabs" id="dash-tabs"></div>
      <div class="dashboard-content" id="dash-content">
        <div style="color: var(--text-dim); text-align: center; padding: 30px;">Click a tab above to inspect metrics</div>
      </div>
      <div id="dash-status"></div>
    </div>
  `;

  const tabContainer = $('#dash-tabs');
  tabs.forEach(tab => {
    const btn = document.createElement('button');
    btn.className = 'dashboard-tab';
    btn.textContent = tab.label;
    btn.dataset.tabId = tab.id;
    btn.addEventListener('click', () => {
      // Mark all tabs as inactive visually, set this one active
      tabContainer.querySelectorAll('.dashboard-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      clickedTabs.add(tab.id);

      showDashboardTab(tab);

      if (tab.critical) {
        btn.classList.add('critical-found');
        completeInvestigation(round);
      }
    });
    tabContainer.appendChild(btn);
  });
}

function showDashboardTab(tab) {
  const content = $('#dash-content');
  if (tab.id === 'inventory') {
    // Inventory: low error rate but VERY high latency — this is the clue
    const bars = Array.from({length: 20}, (_, i) => {
      const height = i < 10 ? (8 + Math.random() * 10) : (40 + i * 3 + Math.random() * 10);
      const isSpike = i >= 10;
      return `<div class="metric-bar ${isSpike ? 'spike' : ''}" style="height:${Math.min(height, 98)}%"></div>`;
    }).join('');

    content.innerHTML = `
      <div class="metric-graph">${bars}</div>
      <div class="metric-status critical">LATENCY p99: 9,800ms (normal: 150ms) | ERROR RATE: 0.1% (normal)</div>
      <div class="critical-badge">Inventory latency is 65x normal. Not returning errors — just slow. Checkout is timing out waiting for inventory to respond. You found the source.</div>
    `;
  } else if (tab.id === 'checkout') {
    const bars = Array.from({length: 20}, (_, i) => {
      const height = i < 12 ? (10 + Math.random() * 15) : (50 + Math.random() * 40);
      const isSpike = i >= 12;
      return `<div class="metric-bar ${isSpike ? 'spike' : ''}" style="height:${height}%"></div>`;
    }).join('');
    content.innerHTML = `
      <div class="metric-graph">${bars}</div>
      <div class="metric-status critical">ERROR RATE: 8.2% (normal: 0.3%) | LATENCY p99: 12,400ms (normal: 800ms)</div>
      <div style="color: var(--amber); font-family: var(--font-mono); font-size: 0.5rem; margin-top: 8px; letter-spacing: 1px;">Checkout errors are high, but is checkout the cause or the victim? Check other services.</div>
    `;
  } else {
    const bars = Array.from({length: 20}, () => {
      const height = 8 + Math.random() * 12;
      return `<div class="metric-bar" style="height:${height}%"></div>`;
    }).join('');
    content.innerHTML = `
      <div class="metric-graph">${bars}</div>
      <div class="metric-status normal">ERROR RATE: 0.2% (normal) | LATENCY p99: 450ms (normal)</div>
      <div style="color: var(--text-dim); font-family: var(--font-mono); font-size: 0.5rem; margin-top: 8px; letter-spacing: 1px;">Storefront looks healthy. The problem is elsewhere.</div>
    `;
  }
}

// --- ROUND 2: Log Investigation ---
function renderLogInvestigation(area, round) {
  let selected = new Set();
  let submitted = false;

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="log-viewer" id="log-viewer"></div>
      <div class="log-status" id="log-status">Selected: 0/3 entries</div>
      <div style="margin-top:12px; text-align:center;">
        <button class="btn-submit-input" id="log-submit" disabled>SUBMIT ANALYSIS</button>
      </div>
      <div id="log-result"></div>
    </div>
  `;

  const viewer = $('#log-viewer');
  LOG_ENTRIES.forEach((entry, idx) => {
    const row = document.createElement('div');
    row.className = 'log-entry';
    row.dataset.idx = idx;
    row.innerHTML = `<span class="log-time">[${entry.time}]</span> <span class="log-source">[${entry.source}]</span> ${entry.text}`;
    row.addEventListener('click', () => {
      if (submitted) return;
      if (selected.has(idx)) {
        selected.delete(idx);
        row.classList.remove('log-selected');
      } else {
        if (selected.size >= 3) return; // max 3
        selected.add(idx);
        row.classList.add('log-selected');
      }
      $('#log-status').textContent = `Selected: ${selected.size}/3 entries`;
      $('#log-submit').disabled = selected.size !== 3;
    });
    viewer.appendChild(row);
  });

  $('#log-submit').addEventListener('click', () => {
    if (submitted || selected.size !== 3) return;
    submitted = true;

    const rows = viewer.querySelectorAll('.log-entry');
    let correctCount = 0;
    LOG_ENTRIES.forEach((entry, idx) => {
      const row = rows[idx];
      row.classList.remove('log-selected');
      if (entry.isKey && selected.has(idx)) {
        row.classList.add('log-correct');
        correctCount++;
      } else if (entry.isKey && !selected.has(idx)) {
        row.classList.add('log-missed');
      } else if (!entry.isKey && selected.has(idx)) {
        row.classList.add('log-wrong');
      }
    });

    const totalKey = LOG_ENTRIES.filter(e => e.isKey).length;
    const resultEl = $('#log-result');

    let feedbackHtml = '';
    if (correctCount === totalKey) {
      feedbackHtml = `<div class="investigation-complete">You traced the problem correctly! Here's the chain:</div>`;
    } else if (correctCount > 0) {
      feedbackHtml = `<div class="investigation-complete">You found part of the chain (${correctCount}/${totalKey}). Here's the full picture:</div>`;
    } else {
      feedbackHtml = `<div class="investigation-complete">Not quite -- here's what actually happened:</div>`;
    }

    feedbackHtml += `
      <div class="log-chain">
        <div class="log-chain-step"><span class="log-chain-num">1</span> Config change at 2:30 PM enabled batch stock validation</div>
        <div class="log-chain-arrow">&#8595;</div>
        <div class="log-chain-step"><span class="log-chain-num">2</span> Under high traffic, batch queries hold connections for 4+ seconds each</div>
        <div class="log-chain-arrow">&#8595;</div>
        <div class="log-chain-step"><span class="log-chain-num">3</span> Connection pool fills up (49/50) — all other requests queue behind them</div>
      </div>
    `;
    resultEl.innerHTML = feedbackHtml;

    $('#log-submit').disabled = true;
    completeInvestigation(round);
  });
}

// --- ROUND 3: Deploy Investigation ---
function renderDeployInvestigation(area, round) {
  let selectedDeploy = null;
  let submitted = false;

  // Build error rate bars
  const maxRate = Math.max(...ERROR_RATE_DATA);
  const barsHtml = ERROR_RATE_DATA.map((rate, i) => {
    const height = Math.max(4, (rate / 50) * 100);
    const isSpike = rate > 20;
    return `<div class="deploy-error-bar ${isSpike ? 'spike' : ''}" style="height:${height}%" title="${rate}%"></div>`;
  }).join('');

  // Deploy markers positioned on the timeline
  const deploysHtml = DEPLOYS.map((d, i) => `
    <div class="deploy-card ${submitted && d.correct ? 'deploy-correct' : ''} ${submitted && !d.correct && selectedDeploy === i ? 'deploy-wrong' : ''}" data-deploy="${i}">
      <div class="deploy-card-marker" style="--marker-color: ${d.correct ? 'var(--red)' : 'var(--green)'}">
        <span class="deploy-card-time">[${d.time}]</span>
        <span class="deploy-card-id">deploy ${d.id}</span>
      </div>
      <div class="deploy-card-title">"${d.title}"</div>
      <div class="deploy-card-author">Deployed by: ${d.author}</div>
      <div class="deploy-card-feedback"></div>
    </div>
  `).join('');

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="deploy-timeline-container">
        <div class="deploy-graph-label">ERROR RATE %</div>
        <div class="deploy-graph">
          <div class="deploy-graph-bars">${barsHtml}</div>
          <div class="deploy-graph-axis">
            <span>17:00</span>
            <span>17:30</span>
            <span>18:00</span>
            <span>18:30</span>
            <span>19:00</span>
            <span>19:30</span>
          </div>
          <div class="deploy-markers">
            <div class="deploy-marker" style="left:5%"><span>#2851</span></div>
            <div class="deploy-marker" style="left:40%"><span>#2852</span></div>
            <div class="deploy-marker" style="left:76%"><span>#2853</span></div>
          </div>
        </div>
      </div>
      <div class="deploy-cards-label">> WHICH DEPLOY CAUSED THE SPIKE? Click to select.</div>
      <div class="deploy-cards" id="deploy-cards">${deploysHtml}</div>
      <div id="deploy-result"></div>
    </div>
  `;

  const cards = area.querySelectorAll('.deploy-card');
  cards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (submitted) return;
      submitted = true;
      selectedDeploy = idx;
      const deploy = DEPLOYS[idx];

      cards.forEach((c, ci) => {
        c.classList.remove('deploy-selected');
        const fb = c.querySelector('.deploy-card-feedback');
        if (DEPLOYS[ci].correct) {
          c.classList.add('deploy-correct');
          fb.innerHTML = `<span class="deploy-check">&#10003;</span> ${DEPLOYS[ci].explanation}`;
        } else if (ci === idx) {
          c.classList.add('deploy-wrong');
          fb.innerHTML = `<span class="deploy-x">&#10007;</span> ${DEPLOYS[ci].explanation}`;
        }
      });

      const resultEl = $('#deploy-result');
      if (deploy.correct) {
        resultEl.innerHTML = `<div class="investigation-complete">Correct. Increasing the batch size made each query larger and slower, pushing the connection pool to 100%. Errors spiked immediately after this deploy.</div>`;
      } else {
        resultEl.innerHTML = `<div class="investigation-complete" style="border-color: var(--amber); color: var(--amber); background: rgba(255,170,0,0.06);">Not quite. Look at the timing — errors spiked right after deploy #2853, not this one. The batch size increase made each query larger and slower.</div>`;
      }

      completeInvestigation(round);
    });
  });
}

// --- ROUND 4: Third-Party Investigation ---
function renderThirdPartyInvestigation(area, round) {
  let checkedSources = new Set();
  let summaryShown = false;

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="tp-alert-banner">
        <span class="tp-alert-icon">!!</span> PAYMENT PROVIDER — SERVICE DISRUPTION DETECTED
      </div>
      <div class="gather-counter" id="tp-counter">0/${THIRD_PARTY_SOURCES.length} sources checked (need 3+)</div>
      <div class="gather-grid" id="tp-grid"></div>
      <div id="tp-summary"></div>
    </div>
  `;

  const grid = $('#tp-grid');
  THIRD_PARTY_SOURCES.forEach((source) => {
    const card = document.createElement('div');
    card.className = 'gather-source';
    card.dataset.id = source.id;
    card.innerHTML = `
      <div class="gather-source-header">
        <span class="gather-icon">${source.icon}</span>
        <span class="gather-label">${source.label}</span>
        <span class="gather-check"></span>
      </div>
      <div class="gather-content"></div>
    `;
    card.addEventListener('click', () => {
      if (card.classList.contains('gather-open')) return;
      card.classList.add('gather-open');
      card.querySelector('.gather-content').textContent = source.content;
      card.querySelector('.gather-check').textContent = '\u2713';
      checkedSources.add(source.id);
      $('#tp-counter').textContent = `${checkedSources.size}/${THIRD_PARTY_SOURCES.length} sources checked (need 3+)`;

      if (checkedSources.size >= 3 && !summaryShown) {
        summaryShown = true;
        $('#tp-summary').innerHTML = `<div class="investigation-complete">You've assessed the situation. The payment provider is down with no ETA. You have options: switch providers (lose wallet payments), enable deferred mode (risk failed charges later), or wait it out. Choose below.</div>`;
        completeInvestigation(round);
      }
    });
    grid.appendChild(card);
  });
}

// --- ROUND 5: System Diagram + Fix Selection ---
function renderDiagramInvestigation(area, round) {
  let selectedFix = null;

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="system-diagram">
        <div class="diagram-node healthy">SHOPPERS</div>
        <div class="diagram-arrow">--&gt;</div>
        <div class="diagram-node healthy">STOREFRONT</div>
        <div class="diagram-arrow">--&gt;</div>
        <div class="diagram-node healthy">CHECKOUT</div>
        <div class="diagram-arrow">--&gt;</div>
        <div class="diagram-node broken">INVENTORY<br><span style="font-size:0.3rem">BATCH QUERIES</span></div>
        <div class="diagram-arrow broken">--&gt;</div>
        <div class="diagram-node broken">DATABASE<br><span style="font-size:0.3rem">47/50 CONNECTIONS</span></div>
      </div>
      <div style="font-family: var(--font-pixel); font-size: 0.45rem; color: var(--amber); letter-spacing: 1px; margin-bottom: 8px; text-align:center;">&gt; SELECT A FIX APPROACH</div>
      <div class="fix-options" id="fix-options">
        <div class="fix-option" data-fix="0">
          <div class="fix-option-title">PAGINATED QUERIES</div>
          <div class="fix-option-desc">Break batch into pages of 20. Fast queries, quick connection release. 25 min.</div>
        </div>
        <div class="fix-option" data-fix="1">
          <div class="fix-option-title">CONNECTION TIMEOUT</div>
          <div class="fix-option-desc">Force-close connections held >500ms. Prevents pool exhaustion. 10 min.</div>
        </div>
        <div class="fix-option" data-fix="2">
          <div class="fix-option-title">LEAVE IT DISABLED</div>
          <div class="fix-option-desc">Rollback is working. Fix properly next week during business hours.</div>
        </div>
      </div>
      <div id="fix-result"></div>
    </div>
  `;

  $$('#fix-options .fix-option').forEach(opt => {
    opt.addEventListener('click', () => {
      $$('#fix-options .fix-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedFix = parseInt(opt.dataset.fix);
      if (!state.investigationComplete) {
        $('#fix-result').innerHTML = `<div class="investigation-complete">Fix approach selected. Now confirm your choice below.</div>`;
        completeInvestigation(round);
      }
    });
  });
}

// --- ROUND 6: Edge Case Investigation ---
function renderEdgeCaseInvestigation(area, round) {
  let selectedOption = null;
  let submitted = false;

  // Build shop cards
  const shopCardsHtml = SHOP_DATA.map(shop => {
    const statusClass = shop.status === 'working' ? 'shop-working' : 'shop-broken';
    const statusIcon = shop.status === 'working' ? '&#10003; WORKING' : '&#10007; BROKEN';
    return `
      <div class="shop-card ${statusClass}">
        <div class="shop-card-header">
          <span class="shop-card-name">${shop.name}</span>
          <span class="shop-card-status">${statusIcon}</span>
        </div>
        <div class="shop-card-details">
          <div class="shop-detail"><span class="shop-detail-label">Theme:</span> ${shop.theme}</div>
          <div class="shop-detail"><span class="shop-detail-label">Currency:</span> ${shop.currency}</div>
          <div class="shop-detail"><span class="shop-detail-label">Shipping:</span> ${shop.shipping}</div>
          <div class="shop-detail"><span class="shop-detail-label">Checkout Apps:</span> ${shop.checkoutApps}</div>
        </div>
      </div>
    `;
  }).join('');

  // Build options
  const optionsHtml = EDGE_CASE_OPTIONS.map((opt, i) => `
    <button class="edgecase-option" data-option="${i}">${opt.label}</button>
  `).join('');

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="shop-comparison-grid">${shopCardsHtml}</div>
      <div class="edgecase-question">> What do the broken shops have in common? Select the configuration causing the issue:</div>
      <div class="edgecase-options" id="edgecase-options">${optionsHtml}</div>
      <div id="edgecase-result"></div>
    </div>
  `;

  area.querySelectorAll('.edgecase-option').forEach(btn => {
    btn.addEventListener('click', () => {
      if (submitted) return;
      submitted = true;
      const optIdx = parseInt(btn.dataset.option);
      const opt = EDGE_CASE_OPTIONS[optIdx];

      // Highlight correct/incorrect
      area.querySelectorAll('.edgecase-option').forEach((b, bi) => {
        b.disabled = true;
        if (EDGE_CASE_OPTIONS[bi].correct) {
          b.classList.add('edgecase-correct');
        } else if (bi === optIdx && !opt.correct) {
          b.classList.add('edgecase-wrong');
        }
      });

      const resultEl = $('#edgecase-result');
      if (opt.correct) {
        resultEl.innerHTML = `<div class="investigation-complete">Correct. Both broken shops use custom shipping rules with a shipping calculator app. The checkout timeout change from Round 1 means checkout waits longer for inventory — but shipping calc apps have their OWN timeout set to the old value. When checkout takes longer than 10s, the shipping calc app crashes the checkout page.</div>`;
      } else {
        resultEl.innerHTML = `<div class="investigation-complete" style="border-color: var(--amber); color: var(--amber); background: rgba(255,170,0,0.06);">Not quite. Look at the combinations: both broken shops have <strong>custom shipping rules with a shipping calculator app</strong>. The shipping calc apps have a timeout that's incompatible with the checkout timeout change from Round 1.</div>`;
      }

      completeInvestigation(round);
    });
  });
}

// --- ROUND 7: Timeline Investigation ---
function renderTimelineInvestigation(area, round) {
  // Build events with dynamic entries for R1/R5 choices
  const events = TIMELINE_EVENTS.map((evt, idx) => {
    let text = evt.text;
    if (evt.dynamic === 'r1') {
      text = state.choiceLabels[0] ? `Team response: "${state.choiceLabels[0]}"` : 'Team deploys initial response';
    }
    return { ...evt, text, idx };
  });

  let tags = {}; // idx -> tag
  let submitted = false;

  area.innerHTML = `
    <div class="investigation-panel">
      <div class="investigation-header"><span class="blink-icon"></span> ${round.investigationPrompt}</div>
      <div class="incident-timeline" id="incident-timeline"></div>
      <div style="margin-top:16px; text-align:center;">
        <button class="btn-submit-input" id="timeline-submit" disabled>SUBMIT ANALYSIS</button>
      </div>
      <div id="timeline-result"></div>
      <div id="takeaway-area"></div>
    </div>
  `;

  const timeline = $('#incident-timeline');
  events.forEach((evt, idx) => {
    const card = document.createElement('div');
    card.className = 'timeline-event-card';
    card.dataset.idx = idx;
    card.innerHTML = `
      <div class="timeline-connector"></div>
      <div class="timeline-event-dot"></div>
      <div class="timeline-event-content">
        <div class="timeline-event-text">${evt.text}</div>
        <div class="timeline-tag-buttons">
          <button class="timeline-tag-btn" data-tag="root-cause">ROOT CAUSE</button>
          <button class="timeline-tag-btn" data-tag="symptom">SYMPTOM</button>
          <button class="timeline-tag-btn" data-tag="response">RESPONSE</button>
        </div>
        <div class="timeline-event-feedback"></div>
      </div>
    `;

    card.querySelectorAll('.timeline-tag-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (submitted) return;
        card.querySelectorAll('.timeline-tag-btn').forEach(b => b.classList.remove('tag-active'));
        btn.classList.add('tag-active');
        tags[idx] = btn.dataset.tag;

        // Check if all events are tagged
        const allTagged = events.every((_, i) => tags[i] !== undefined);
        $('#timeline-submit').disabled = !allTagged;
      });
    });

    timeline.appendChild(card);
  });

  $('#timeline-submit').addEventListener('click', () => {
    if (submitted) return;
    submitted = true;

    let correctCount = 0;
    const cards = timeline.querySelectorAll('.timeline-event-card');
    events.forEach((evt, idx) => {
      const card = cards[idx];
      const feedback = card.querySelector('.timeline-event-feedback');
      const isCorrect = tags[idx] === evt.correctTag;
      if (isCorrect) {
        correctCount++;
        card.classList.add('timeline-correct');
        feedback.innerHTML = '<span class="timeline-check">&#10003;</span> Correct';
      } else {
        card.classList.add('timeline-incorrect');
        const tagLabels = { 'root-cause': 'ROOT CAUSE', 'symptom': 'SYMPTOM', 'response': 'RESPONSE' };
        feedback.innerHTML = `<span class="timeline-x">&#10007;</span> Was: ${tagLabels[evt.correctTag]}`;
      }
      // Disable buttons
      card.querySelectorAll('.timeline-tag-btn').forEach(b => b.disabled = true);
    });

    const resultEl = $('#timeline-result');
    resultEl.innerHTML = `
      <div class="investigation-complete">${correctCount}/${events.length} correct</div>
      <div class="timeline-explanation">
        <p>This incident had 2 internal root causes and 2 external factors:</p>
        <p><strong>Internal (preventable):</strong> The batch validation config change (catch with load testing) and the bad deploy during the incident (prevent with deploy freezes).</p>
        <p><strong>External (prepare for):</strong> Traffic spike and payment provider outage. You can't prevent these, but you can build resilience.</p>
        <p>Action items that prevent recurrence target the internal causes.</p>
      </div>
    `;

    $('#timeline-submit').disabled = true;
    completeInvestigation(round);
  });
}

// ============================================================
// INVESTIGATION COMPLETE -> UNLOCK CHOICES
// ============================================================
function completeInvestigation(round) {
  state.investigationComplete = true;
  state.roundPhase = 'choose';
  renderChoicesUnlocked(round);
}

function renderChoicesLocked(round) {
  const area = $('#choices-area');
  area.innerHTML = `
    <div class="choices-container">
      <div class="choices-header">&gt; CHOOSE YOUR ACTION</div>
      <div class="choices-locked-msg">COMPLETE THE INVESTIGATION ABOVE TO UNLOCK CHOICES</div>
      ${round.choices.map(c => `
        <button class="choice-btn" disabled>
          <div class="choice-label">${c.label}</div>
          <div class="choice-title">${c.title}</div>
          <div class="choice-desc">${c.desc}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderChoicesUnlocked(round) {
  const area = $('#choices-area');
  area.innerHTML = `
    <div class="choices-container">
      <div class="choices-header">&gt; CHOOSE YOUR ACTION</div>
      ${round.choices.map((c, i) => `
        <button class="choice-btn" data-choice="${i}">
          <div class="choice-label">${c.label}</div>
          <div class="choice-title">${c.title}</div>
          <div class="choice-desc">${c.desc}</div>
        </button>
      `).join('')}
    </div>
  `;

  area.querySelectorAll('.choice-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const choiceIdx = parseInt(btn.dataset.choice);
      makeChoice(round, choiceIdx);
    });
  });
}

// ============================================================
// CHOICE MADE -> SHOW CONSEQUENCE
// ============================================================
function makeChoice(round, choiceIdx) {
  const choice = round.choices[choiceIdx];
  state.choices.push(choiceIdx);
  state.choiceLabels.push(choice.title);
  state.roundPhase = 'consequence';

  // Disable all choice buttons
  const choiceButtons = $$('#choices-area .choice-btn');
  choiceButtons.forEach((btn, i) => {
    btn.disabled = true;
    if (i === choiceIdx) btn.classList.add('selected');
  });

  // Apply score changes
  state.scores.revenue = Math.max(0, Math.min(100, state.scores.revenue + choice.scores.revenue));
  state.scores.trust = Math.max(0, Math.min(100, state.scores.trust + choice.scores.trust));
  state.scores.morale = Math.max(0, Math.min(100, state.scores.morale + choice.scores.morale));
  updateScoreDisplay(choice.scores);

  // Render consequence, lesson, discussion
  const consequenceArea = $('#consequence-area');
  const scoreChangesHtml = ['revenue', 'trust', 'morale'].map(m => {
    const val = choice.scores[m];
    if (val === 0) return `<span class="score-change neutral">${m.toUpperCase()} +0</span>`;
    const cls = val > 0 ? 'positive' : 'negative';
    const sign = val > 0 ? '+' : '';
    return `<span class="score-change ${cls}">${m.toUpperCase()} ${sign}${val}</span>`;
  }).join('');

  consequenceArea.innerHTML = `
    <div class="consequence-panel">
      <div class="consequence-header">&gt; CONSEQUENCE</div>
      <div class="consequence-text">${choice.consequence}</div>
      <div class="score-changes">${scoreChangesHtml}</div>
    </div>

    <div class="lesson-panel">
      <div class="lesson-header">&gt; LESSON</div>
      <div class="lesson-text">${round.lesson}</div>
    </div>

    <div class="discussion-panel">
      <div class="discussion-header">&gt; DISCUSS WITH YOUR TEAM</div>
      <div class="discussion-text">${round.discussion}</div>
    </div>

    <button class="btn-next" id="btn-next-round">
      ${state.currentRound < 6 ? 'NEXT ROUND >>' : 'SEE RESULTS >>'}
    </button>
  `;

  $('#btn-next-round').addEventListener('click', () => {
    advanceToNext();
  });
}

// ============================================================
// ADVANCE TO NEXT ROUND OR END
// ============================================================
function advanceToNext() {
  const nextRound = state.currentRound + 1;

  if (nextRound === 4 && state.currentRound === 3) {
    // Show mid-game interlude between round 4 (index 3) and round 5 (index 4)
    showInterlude(nextRound);
  } else if (nextRound >= 7) {
    showEndScreen();
  } else {
    startRound(nextRound);
  }
}

// ============================================================
// MID-GAME INTERLUDE
// ============================================================
function showInterlude(nextRoundIndex) {
  showScreen('interlude');
  const container = $('#interlude-content');

  const timelineItems = [];
  for (let i = 0; i < 4; i++) {
    const r = ROUNDS[i];
    const choiceTitle = state.choiceLabels[i] || 'Unknown';
    timelineItems.push(`
      <div class="timeline-item" style="animation-delay: ${i * 0.3}s">
        <div class="timeline-dot" style="background: var(--${i < 2 ? 'amber' : 'green'});"></div>
        <div class="timeline-text"><strong>${r.title}:</strong> You chose "${choiceTitle}"</div>
      </div>
    `);
  }

  const total = state.scores.revenue + state.scores.trust + state.scores.morale;

  container.innerHTML = `
    <div class="interlude-title">. . . INCOMING TRANSMISSION . . .</div>
    <div style="font-family: var(--font-pixel); font-size: 0.6rem; color: var(--green); margin-bottom: 24px; letter-spacing: 2px;">THE STORY SO FAR</div>

    <div class="interlude-timeline">${timelineItems.join('')}</div>

    <div class="interlude-scores">
      <div style="display:grid; grid-template-columns: 1fr 1fr 1fr; gap:12px;">
        <div class="stat-card">
          <div class="stat-value">${state.scores.revenue}</div>
          <div class="stat-label">REVENUE</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.scores.trust}</div>
          <div class="stat-label">TRUST</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.scores.morale}</div>
          <div class="stat-label">MORALE</div>
        </div>
      </div>
      <div style="text-align:center; margin-top:8px; font-family: var(--font-pixel); font-size: 0.45rem; color: var(--text-dim); letter-spacing: 1px;">COMBINED: ${total}/300</div>
    </div>

    <div class="news-ticker">
      <span class="ticker-content">BREAKING: Shoppster platform experiencing service disruptions during major flash sale ... Urban Threads CEO demands answers ... Engineering team working through the night ... Payment provider issues reported ...</span>
    </div>

    <div class="interlude-msg">Your engineering team has found the root cause. But three more critical decisions lie ahead — the fix, an edge case, and the retrospective...</div>

    <button class="btn-primary" id="btn-continue" style="width:100%; max-width:300px; margin:0 auto; display:block;">CONTINUE MISSION</button>
  `;

  $('#btn-continue').addEventListener('click', () => {
    startRound(nextRoundIndex);
  });

  // Auto-advance after 20 seconds
  const autoAdvance = setTimeout(() => {
    // Only advance if still on interlude
    if (screens.interlude.classList.contains('active')) {
      startRound(nextRoundIndex);
    }
  }, 20000);

  // Clear timeout if they click
  $('#btn-continue').addEventListener('click', () => clearTimeout(autoAdvance), { once: true });
}

// ============================================================
// END SCREEN
// ============================================================
function showEndScreen() {
  showScreen('end');
  const container = $('#end-content');
  const total = state.scores.revenue + state.scores.trust + state.scores.morale;

  // Determine rating
  const rating = RATINGS.find(r => total >= r.min);

  // Build choice recap
  const recapHtml = ROUNDS.map((r, i) => `
    <div class="recap-round">
      <div class="recap-round-title">ROUND ${i + 1}: ${r.title}</div>
      <div class="recap-choice">Your choice: ${state.choiceLabels[i] || 'N/A'}</div>
      <div class="recap-lesson">${r.lesson}</div>
    </div>
  `).join('');

  // Build skills
  const skillsHtml = SKILLS.map(s => `<div class="skill-tag">${s}</div>`).join('');

  const responsesHtml = '';

  // Score color
  function scoreColor(val) {
    if (val >= 70) return 'var(--green)';
    if (val >= 40) return 'var(--amber)';
    return 'var(--red)';
  }

  container.innerHTML = `
    <div class="end-title">EVERYTHING IS FINE</div>
    <div class="end-subtitle">...SIMULATION COMPLETE</div>

    <div class="final-scores-grid">
      <div class="final-score-card">
        <div class="final-score-value" style="color:${scoreColor(state.scores.revenue)}">${state.scores.revenue}</div>
        <div class="final-score-label">REVENUE</div>
      </div>
      <div class="final-score-card">
        <div class="final-score-value" style="color:${scoreColor(state.scores.trust)}">${state.scores.trust}</div>
        <div class="final-score-label">TRUST</div>
      </div>
      <div class="final-score-card">
        <div class="final-score-value" style="color:${scoreColor(state.scores.morale)}">${state.scores.morale}</div>
        <div class="final-score-label">MORALE</div>
      </div>
    </div>

    <div class="final-total-card">
      <div class="final-total-value">${total}/300</div>
      <div class="final-total-label">TOTAL SCORE</div>
    </div>

    <div class="rating-card">
      <div class="rating-title">"${rating.title}"</div>
      <div class="rating-desc">${rating.desc}</div>
    </div>

    <div class="skills-section">
      <div class="skills-header">&gt; SKILLS YOU PRACTICED</div>
      <div class="skills-grid">${skillsHtml}</div>
    </div>

    <div class="recap-section">
      <div class="recap-header">&gt; CHOICE RECAP + LESSONS</div>
      ${recapHtml}
    </div>

    ${responsesHtml}

    <div class="closing-message">
      <div class="closing-text">
        Incidents are normal. Every platform has them. The skill is in how you investigate, decide, and learn. You practiced all of that.
      </div>
    </div>

    <button class="btn-play-again" id="btn-play-again">PLAY AGAIN</button>
  `;

  $('#btn-play-again').addEventListener('click', () => {
    resetGame();
  });
}

// ============================================================
// UTILITY
// ============================================================
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function resetGame() {
  state.teamName = '';
  state.currentRound = 0;
  state.scores = { revenue: 60, trust: 60, morale: 60 };
  state.choices = [];
  state.choiceLabels = [];
  state.investigationComplete = false;
  state.roundPhase = 'investigate';

  const teamInput = $('#team-name');
  if (teamInput) teamInput.value = '';

  showScreen('landing');
}

// ============================================================
// INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Landing screen - Start button
  $('#start-btn').addEventListener('click', () => {
    state.teamName = $('#team-name').value.trim() || 'TEAM ALPHA';
    startBootSequence();
  });

  // Also allow Enter key on team name input
  $('#team-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      state.teamName = $('#team-name').value.trim() || 'TEAM ALPHA';
      startBootSequence();
    }
  });

  // Boot skip button
  $('#boot-skip').addEventListener('click', skipBoot);

  // Allow any key to skip boot (after a brief delay so it doesn't trigger immediately)
  setTimeout(() => {
    document.addEventListener('keydown', function bootKeyHandler(e) {
      if (screens.boot.classList.contains('active') && !bootComplete) {
        skipBoot();
      }
      // Only remove if we actually skipped
      if (bootComplete) {
        document.removeEventListener('keydown', bootKeyHandler);
      }
    });
  }, 500);

  // Initialize score bars
  updateScoreDisplay();
});
