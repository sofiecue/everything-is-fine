// ============================================================
// MISSION CONTROL: AI Incident Response Simulator
// ============================================================

// === SCENARIO DATA ===
const SCENARIO = {
  rounds: [
    // ROUND 1: The First Alert
    {
      title: "Round 1: The First Alert",
      situation: [
        {
          type: "monitor",
          severity: "critical",
          content: {
            title: "STOREFRONT API RESPONSE TIME",
            value: "8,200",
            unit: "ms (p99)",
            prevValue: "200ms",
            graph: [10, 12, 11, 13, 15, 14, 20, 35, 55, 70, 85, 92, 95, 98, 100],
          },
        },
        {
          type: "pager",
          severity: "critical",
          content: {
            text: 'CRITICAL: p99 latency > 5s on storefront-api | Urban Threads storefront',
          },
        },
        {
          type: "slack",
          severity: "critical",
          content: {
            avatar: "🤖",
            author: "AlertBot",
            time: "9:02 PM",
            text: "Urban Threads storefront response time degraded. 47 customer complaints in the last 10 minutes.",
          },
        },
        {
          type: "tweet",
          severity: "warning",
          content: {
            name: "jess",
            handle: "@jessbuysthings",
            verified: false,
            text: 'trying to buy from @UrbanThreads flash sale and the site is SO slow wtf 😭',
            metrics: { replies: "23", retweets: "89", likes: "342" },
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Scale up servers immediately",
          desc: "Throw resources at it. More servers = more capacity. We can figure out why later.",
        },
        {
          letter: "B",
          title: "Investigate root cause first",
          desc: "Let's not burn money blindly. Pull up the dashboards, find the bottleneck, then act.",
        },
        {
          letter: "C",
          title: "Disable the AI RecEngine to reduce load",
          desc: "The recommendation engine is probably hammering the database. Kill it to buy time.",
        },
      ],
      consequences: [
        {
          scores: { revenue: 5, trust: 0, morale: -10 },
          text: "Servers are scaling... but you're spending $500/hour on extra compute and you still don't know WHY it's slow. The extra capacity helps for now, but for how long?",
        },
        {
          scores: { revenue: -10, trust: -5, morale: 5 },
          text: "You found it: the RecEngine is making 10x more DB queries per request than expected under this load. Now you know. But those 15 minutes cost the merchant real money.",
        },
        {
          scores: { revenue: -5, trust: 5, morale: 0 },
          text: "Site snaps back to normal in seconds. Customers are happy. But the merchant's conversion rate just dropped 20% because personalized recommendations are gone during their biggest sale ever.",
        },
      ],
      transition: "While you deal with the performance crisis, your team gets another alert...",
    },

    // ROUND 2: SmartBot Goes Rogue
    {
      title: "Round 2: SmartBot Goes Rogue",
      situation: [
        {
          type: "slack",
          severity: "warning",
          content: {
            avatar: "🧑‍💻",
            author: "Priya (Engineer)",
            time: "9:24 PM",
            text: "uhh has anyone seen what SmartBot is saying to customers?",
          },
        },
        {
          type: "chatbot",
          severity: "critical",
          content: {
            messages: [
              { role: "user", text: "Is the vintage denim jacket still available in medium?" },
              { role: "bot", text: "Yes! We have 12 in stock at $45.99!" },
            ],
            correction: "Actual: SOLD OUT | Real price: $89.99",
          },
        },
        {
          type: "chatbot",
          severity: "critical",
          content: {
            messages: [
              { role: "user", text: "Any update on order #4821?" },
              { role: "bot", text: "Your order #4821 has been shipped! 📦" },
            ],
            correction: "Actual: Order has NOT shipped",
          },
        },
        {
          type: "stat",
          severity: "warning",
          content: {
            value: "340",
            label: "conversations handled by SmartBot in last hour. Estimated 30% contain incorrect information.",
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Kill SmartBot, switch to static FAQ page",
          desc: 'Pull the plug. Replace it with a simple FAQ page and a "high volume" banner. No AI, no risk.',
        },
        {
          letter: "B",
          title: "Add a disclaimer and keep it running",
          desc: '"Put up a banner: Responses may be inaccurate during high traffic. Better than nothing."',
        },
        {
          letter: "C",
          title: "Deploy team to manually monitor SmartBot",
          desc: "Have two people watch the chatbot in real-time and correct bad responses as they happen.",
        },
      ],
      consequences: [
        {
          scores: { revenue: -5, trust: 10, morale: 5 },
          text: "SmartBot is offline. The FAQ page isn't glamorous, but it's honest. A few customers leave because they couldn't get a quick answer, but nobody's getting lied to anymore.",
        },
        {
          scores: { revenue: 0, trust: -15, morale: -5 },
          text: "The disclaimer helps legally, but customers are screenshotting the wrong prices next to the disclaimer banner. It's becoming a meme. \"ShopFlash: where the AI lies but at least they warn you first 💀\"",
        },
        {
          scores: { revenue: 0, trust: 0, morale: -15 },
          text: "Your team is trying their best, but at 340 conversations per hour, they're catching maybe half the errors. They're exhausted and frustrated. One of them Slacks you: \"this is not sustainable.\"",
        },
      ],
      transition: "Before you can catch your breath, an escalation lands in your inbox...",
    },

    // ROUND 3: The Merchant Escalation
    {
      title: "Round 3: The Merchant Escalation",
      situation: [
        {
          type: "email",
          severity: "critical",
          content: {
            from: "Jordan Chen, CEO of Urban Threads",
            to: "ShopFlash CEO",
            subject: "URGENT — Your platform is costing me thousands",
            body: "Our flash sale was supposed to do $200K tonight. We're at $80K and dropping. Your AI recommended sold-out products, your chatbot quoted wrong prices, and my customers are furious. I have a call with [Competitor Platform] on Monday. Fix this or we're done.",
          },
        },
        {
          type: "slack",
          severity: "critical",
          content: {
            avatar: "👤",
            author: "CEO",
            time: "9:48 PM",
            text: "Team — just got this from Urban Threads. This is a top account. What's our plan? I need something I can respond with in 30 minutes.",
          },
        },
        {
          type: "monitor",
          severity: "critical",
          content: {
            title: "URBAN THREADS FLASH SALE — LIVE",
            value: "$80K",
            unit: "of $200K target",
            prevValue: "Revenue ticking down",
            graph: [90, 85, 80, 70, 55, 45, 42, 40, 38, 36, 35, 34, 33, 32, 31],
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Incident Commander calls Urban Threads directly",
          desc: "Get Jordan on the phone now. Be transparent about what happened, give a realistic ETA, show you're taking this seriously.",
        },
        {
          letter: "B",
          title: "CEO sends a polished apology email with a credit",
          desc: "Have the CEO respond with empathy, a $10K platform credit, and a promise to follow up with a full report tomorrow.",
        },
        {
          letter: "C",
          title: "Fix first, communicate after",
          desc: "Actions speak louder than words. Get everything working perfectly, THEN reach out with good news instead of promises.",
        },
      ],
      consequences: [
        {
          scores: { revenue: 5, trust: 10, morale: 10 },
          text: "Jordan is still frustrated but says: \"Thank you for calling. Nobody ever calls. Give me an update by midnight and we'll see.\" Your team feels heard too — the IC is shielding them from the chaos above.",
        },
        {
          scores: { revenue: 5, trust: 5, morale: 0 },
          text: "Jordan responds: \"Thanks for the credit but I need to know what happened technically. My CTO is asking questions I can't answer.\" It bought time but didn't build real trust.",
        },
        {
          scores: { revenue: -15, trust: -10, morale: -5 },
          text: "By the time you reach out, Jordan has already emailed two competitors. \"If you had just called me an hour ago, I wouldn't be having these conversations.\" Silence was the worst option.",
        },
      ],
      transition: "As you manage the merchant relationship, something much bigger is brewing on social media...",
    },

    // ROUND 4: The Viral Moment
    {
      title: "Round 4: The Viral Moment",
      situation: [
        {
          type: "tweet",
          severity: "critical",
          content: {
            name: "Alex Rivera",
            handle: "@TechReporter",
            verified: true,
            text: 'AI in e-commerce is NOT ready. This is @ShopFlash\'s chatbot during a live sale. "Your order has been shipped to the moon 🌙" Thread 🧵👇',
            metrics: { replies: "847", retweets: "3.2K", likes: "12.4K" },
          },
        },
        {
          type: "tweet",
          severity: "warning",
          content: {
            name: "Alex Rivera",
            handle: "@TechReporter",
            verified: true,
            text: "Merchant tells me they've lost over $100K tonight due to AI errors. More merchants coming forward in DMs.",
            metrics: { replies: "312", retweets: "1.8K", likes: "6.7K" },
          },
        },
        {
          type: "slack",
          severity: "warning",
          content: {
            avatar: "📣",
            author: "PR Team",
            time: "10:15 PM",
            text: "We're getting press inquiries. CNN Business wants a comment. What do we say?",
          },
        },
        {
          type: "tweet",
          severity: "info",
          content: {
            name: "various replies",
            handle: "@public",
            verified: false,
            text: '"this is why I don\'t trust AI with my money" / "ShopFlash is cooked 💀" / "I literally got charged the wrong price"',
            metrics: { replies: "", retweets: "", likes: "" },
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Respond publicly with full transparency",
          desc: "Post a public thread: here's exactly what happened, what we've done, and what we're doing to prevent it. Own it.",
        },
        {
          letter: "B",
          title: "Stay quiet online, fix everything, respond tomorrow",
          desc: "Don't engage with the viral moment. Fix the issues, let it blow over, and put out a thoughtful blog post in the morning.",
        },
        {
          letter: "C",
          title: "Take SmartBot offline with a public statement",
          desc: "Post: 'We've taken our AI assistant offline to ensure accuracy. We'll bring it back when it meets our standards.' Then go dark.",
        },
      ],
      consequences: [
        {
          scores: { revenue: 5, trust: 15, morale: 10 },
          text: "Your transparency thread gets 2x the engagement of the original negative tweet. Replies shift from \"ShopFlash is trash\" to \"respect for owning this publicly.\" A Senior Engineer from another company quote-tweets: \"This is how you handle an incident. Take notes.\"",
        },
        {
          scores: { revenue: -5, trust: -10, morale: -5 },
          text: "By morning, the story has been picked up by 3 outlets. Without your input, the narrative is \"AI startup fails spectacularly, stays silent.\" Your blog post feels like damage control, not leadership.",
        },
        {
          scores: { revenue: 0, trust: 5, morale: 0 },
          text: "The statement is fine. It stops the bleeding. But \"going dark\" means the journalist fills in the blanks. It's not a disaster, but it's a missed opportunity to turn a crisis into a credibility moment.",
        },
      ],
      transition: "While social media rages, your engineering team has been heads-down finding the root cause...",
    },

    // ROUND 5: The Fix
    {
      title: "Round 5: The Fix",
      situation: [
        {
          type: "slack",
          severity: "green",
          content: {
            avatar: "🔧",
            author: "Lead Engineer",
            time: "11:18 PM",
            text: "Found the root cause. The RecEngine's ML model was re-querying the product database on every single recommendation request instead of using the cache. Under normal traffic, no problem. Under 100x traffic, it created a cascading failure that also corrupted SmartBot's context window with stale data.",
          },
        },
        {
          type: "diagram",
          severity: "warning",
          content: {
            lines: [
              "High traffic (100x)",
              "  → DB connection pool exhausted",
              "  → Stale cache served to SmartBot",
              "  → Wrong prices / availability shown",
              "  → Customer complaints + merchant losses",
            ],
          },
        },
        {
          type: "clock",
          severity: "warning",
          content: {
            time: "11:30 PM",
            label: "Flash sale ends at midnight",
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Deploy a query rate limiter (hotfix)",
          desc: "Cap RecEngine to 100 queries/sec. Recommendations will be slower and less personalized, but the DB stops melting. Ship it in 10 minutes.",
        },
        {
          letter: "B",
          title: "Spin up a read replica database",
          desc: "Add a separate database for RecEngine reads. Full fix, full performance. But it takes 30-40 minutes and there's a small risk of downtime during the switchover.",
        },
        {
          letter: "C",
          title: "Switch RecEngine to async mode",
          desc: 'Recommendations load after the page, not during. Users see "Loading recommendations..." for a second, but the core shopping experience is instant. 20-minute deploy.',
        },
      ],
      consequences: [
        {
          scores: { revenue: -5, trust: 5, morale: 5 },
          text: "The hotfix ships clean. Site stabilizes. Recommendations are basic but functional. The sale's last 30 minutes run smoothly. Your team finally exhales.",
        },
        {
          scores: { revenue: 10, trust: 5, morale: -10 },
          text: "The replica spins up... switchover begins... 45 seconds of elevated errors... and it's live. Full performance. The last 20 minutes of the sale are the best of the night. But your team aged 5 years in those 45 seconds.",
        },
        {
          scores: { revenue: 0, trust: 10, morale: 10 },
          text: "Users see \"Loading your picks...\" for 1.5 seconds while the rest of the page is buttery smooth. Conversion actually ticks UP because the fast page load reduces bounce rate. Your lead engineer Slacks: \"honestly this should be how it works all the time.\"",
        },
      ],
      transition: "The flash sale ends at midnight. Your team finally closes their laptops. But the story isn't over yet...",
    },

    // ROUND 6: The Morning After
    {
      title: "Round 6: The Morning After",
      situation: [
        {
          type: "monitor",
          severity: "green",
          content: {
            title: "URBAN THREADS FLASH SALE — FINAL",
            value: "$142K",
            unit: "total revenue",
            prevValue: "Target: $200K",
            graph: [90, 85, 70, 45, 35, 32, 33, 40, 55, 65, 72, 78, 82, 85, 88],
          },
        },
        {
          type: "slack",
          severity: "green",
          content: {
            avatar: "👔",
            author: "Jordan Chen (Urban Threads)",
            time: "9:12 AM",
            text: "Last night was rough but I appreciate how your team handled it. Let's talk Monday.",
          },
        },
        {
          type: "slack",
          severity: "info",
          content: {
            avatar: "👤",
            author: "CEO",
            time: "9:30 AM",
            text: "Good work team. We need a plan for what we tell customers, the board, and the public. What's the move?",
          },
        },
        {
          type: "slack",
          severity: "green",
          content: {
            avatar: "💬",
            author: "#incident-response",
            time: "9:31 AM",
            text: "😴 \"we did it\" / \"please let me sleep\" / 🎉 / \"never again\"",
          },
        },
      ],
      choices: [
        {
          letter: "A",
          title: "Publish a detailed public post-mortem",
          desc: "Full transparency: what broke, why, how you fixed it, and what you're changing. Share it on your engineering blog and send to Urban Threads.",
        },
        {
          letter: "B",
          title: "Internal retrospective only, private update to merchant",
          desc: "Do a thorough internal retro. Share findings with Urban Threads privately. No public post — why air dirty laundry?",
        },
        {
          letter: "C",
          title: "Call Urban Threads first, then decide about public comms together",
          desc: "Walk Jordan through everything on a call. Ask what they'd want to see publicly. Make the merchant a partner in the response, not a victim.",
        },
      ],
      consequences: [
        {
          scores: { revenue: 5, trust: 15, morale: 10 },
          text: "The post-mortem goes semi-viral in tech circles. \"ShopFlash's incident response is better than most companies 10x their size.\" Three merchants reach out saying they want to switch TO your platform because of how you handled it.",
        },
        {
          scores: { revenue: 0, trust: 0, morale: 5 },
          text: "The internal retro surfaces great improvements. But the last public memory of ShopFlash is the \"shipped to the moon\" tweet. Without a counter-narrative, that's the story.",
        },
        {
          scores: { revenue: 10, trust: 10, morale: 10 },
          text: "Jordan is impressed. \"No platform has ever walked me through an incident like this. Let's do a joint case study.\" Urban Threads renews for 2 years. Your team sees the direct impact of their 3 AM work.",
        },
      ],
      transition: null,
    },
  ],
};

const RATINGS = [
  {
    min: 450,
    title: "Chief Incident Officer",
    desc: "You navigated the crisis like a seasoned pro. Your team trusts you, your merchant loves you, and the internet respects you.",
  },
  {
    min: 380,
    title: "Crisis Captain",
    desc: "Strong decisions under pressure. A few rough patches but you kept the ship afloat and your team intact.",
  },
  {
    min: 300,
    title: "Firefighter",
    desc: "You put out the fires, but got a few burns along the way. The good news? You learned a LOT tonight.",
  },
  {
    min: 0,
    title: "Chaos Agent",
    desc: "It was a rough night. But here's the thing -- the best incident responders got there by surviving nights exactly like this. You'll be better next time.",
  },
];

const CLOSING_MESSAGE =
  "In real tech companies, incidents like this happen all the time. The best teams aren't the ones who never fail -- they're the ones who communicate, collaborate, and learn. Tonight, you practiced all three. Nice work.";

// === CONSTANTS ===
const METRICS = ["revenue", "trust", "morale"];
const TOTAL_ROUNDS = SCENARIO.rounds.length;

function clamp(val, min = 0, max = 100) {
  return Math.max(min, Math.min(max, val));
}

function severityColor(severity) {
  return severity === "critical" ? "red" : severity === "warning" ? "amber" : "green";
}

// === GAME STATE ===
const state = {
  teamName: "",
  currentRound: 0,
  scores: { revenue: 70, trust: 80, morale: 90 },
  choices: [],
};

// === DOM HELPERS ===
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function showScreen(id) {
  $$(".screen").forEach((s) => s.classList.remove("active"));
  $(`#${id}`).classList.add("active");
  window.scrollTo(0, 0);
}

// === RENDERING FUNCTIONS ===

function wrapPanel(severity, delay, innerHTML) {
  return `<div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">${innerHTML}</div>`;
}

function renderSituationElement(item, index) {
  const delay = index * 0.1;

  switch (item.type) {
    case "monitor":
      return renderMonitor(item.content, item.severity, delay);
    case "pager":
      return renderPager(item.content, delay);
    case "slack":
      return renderSlack(item.content, item.severity, delay);
    case "tweet":
      return renderTweet(item.content, item.severity, delay);
    case "email":
      return renderEmail(item.content, item.severity, delay);
    case "chatbot":
      return renderChatbot(item.content, item.severity, delay);
    case "stat":
      return renderStat(item.content, item.severity, delay);
    case "diagram":
      return renderDiagram(item.content, item.severity, delay);
    case "clock":
      return renderClock(item.content, delay);
    default:
      return "";
  }
}

function renderMonitor(c, severity, delay) {
  const bars = c.graph
    .map((v) => {
      const cls = v > 80 ? "spike" : v > 50 ? "warn" : "";
      return `<div class="bar ${cls}" style="height:${v}%"></div>`;
    })
    .join("");
  const valClass = `stat-${severityColor(severity)}`;
  return wrapPanel(severity, delay, `
      <div class="monitor-card">
        <div class="monitor-title">${c.title}</div>
        <div class="monitor-stat">
          <span class="stat-value ${valClass}">${c.value}</span>
          <span class="stat-unit">${c.unit}</span>
        </div>
        <div class="monitor-prev-value">was ${c.prevValue}</div>
        <div class="monitor-graph">${bars}</div>
      </div>`);
}

function renderPager(c, delay) {
  return wrapPanel("critical", delay, `
      <div class="pager-alert">
        <span class="pager-icon">🔔</span>
        <span class="pager-text">${c.text}</span>
      </div>`);
}

function renderSlack(c, severity, delay) {
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="fake-ui">
        <div class="ui-label"><div class="dot ${severity === "critical" ? "red" : severity === "warning" ? "amber" : "green"}"></div> SLACK</div>
        <div class="slack-msg">
          <div class="slack-avatar">${c.avatar}</div>
          <div class="slack-body">
            <div class="slack-author">${c.author} <span class="slack-time">${c.time}</span></div>
            <div class="slack-text">${c.text}</div>
          </div>
        </div>
      </div>
    </div>`;
}

function renderTweet(c, severity, delay) {
  const verified = c.verified
    ? ' <span class="tweet-verified">&#10003;</span>'
    : "";
  const metricsHTML = (c.metrics.replies || c.metrics.retweets || c.metrics.likes)
    ? `<div class="tweet-metrics">
        ${c.metrics.replies ? `<span>💬 ${c.metrics.replies}</span>` : ''}
        ${c.metrics.retweets ? `<span>🔁 ${c.metrics.retweets}</span>` : ''}
        ${c.metrics.likes ? `<span>❤️ ${c.metrics.likes}</span>` : ''}
      </div>`
    : '';
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="tweet-card">
        <div class="tweet-header">
          <div class="tweet-avatar">🐦</div>
          <div>
            <div class="tweet-name">${c.name}${verified}</div>
            <div class="tweet-handle">${c.handle}</div>
          </div>
        </div>
        <div class="tweet-text">${c.text}</div>
        ${metricsHTML}
      </div>
    </div>`;
}

function renderEmail(c, severity, delay) {
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="email-card">
        <div class="email-header"><strong>From:</strong> ${c.from}<br><strong>To:</strong> ${c.to}</div>
        <div class="email-subject">${c.subject}</div>
        <div class="email-body">${c.body}</div>
      </div>
    </div>`;
}

function renderChatbot(c, severity, delay) {
  const msgs = c.messages
    .map(
      (m) => `
    <div class="chatbot-msg ${m.role === "user" ? "user-msg" : "bot-msg"}">
      <div class="chatbot-label">${m.role === "user" ? "CUSTOMER" : "SMARTBOT"}</div>
      <div class="chatbot-bubble">${m.text}</div>
    </div>`
    )
    .join("");
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="fake-ui">
        <div class="ui-label"><div class="dot red"></div> SMARTBOT CONVERSATION</div>
        <div class="chatbot-convo">
          ${msgs}
        </div>
        <div class="chatbot-correction">&#9888; ${c.correction}</div>
      </div>
    </div>`;
}

function renderStat(c, severity, delay) {
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="stat-counter">
        <span class="counter-value">${c.value}</span>
        <span class="counter-label">${c.label}</span>
      </div>
    </div>`;
}

function renderDiagram(c, severity, delay) {
  const lines = c.lines
    .map((l) => {
      if (l.startsWith("  →")) {
        return `<span class="arrow">  →</span>${l.slice(3)}`;
      }
      return `<span class="highlight">${l}</span>`;
    })
    .join("\n");
  return `
    <div class="situation-panel severity-${severity}" style="animation-delay:${delay}s">
      <div class="fake-ui">
        <div class="ui-label"><div class="dot amber"></div> ROOT CAUSE ANALYSIS</div>
      </div>
      <div class="diagram-card"><pre>${lines}</pre></div>
    </div>`;
}

function renderClock(c, delay) {
  return `
    <div class="situation-panel severity-warning" style="animation-delay:${delay}s">
      <div class="clock-label">${c.label}</div>
      <div class="clock-display">${c.time}</div>
    </div>`;
}

// === SCORE BAR ===

function updateScoreBar(animate) {
  const s = state.scores;
  const vals = { revenue: s.revenue, trust: s.trust, morale: s.morale };

  for (const key of ["revenue", "trust", "morale"]) {
    const val = Math.max(0, Math.min(100, vals[key]));
    const bar = $(`#${key}-bar`);
    const valEl = $(`#${key}-value`);

    bar.style.width = val + "%";
    valEl.textContent = val;

    // Color coding
    bar.classList.remove("bar-low", "bar-mid");
    if (val <= 30) bar.classList.add("bar-low");
    else if (val <= 50) bar.classList.add("bar-mid");
  }

  // Progress
  const dotsEl = $("#progress-dots");
  dotsEl.innerHTML = "";
  for (let i = 0; i < 6; i++) {
    const dot = document.createElement("div");
    dot.className = "progress-dot";
    if (i < state.currentRound) dot.classList.add("completed");
    else if (i === state.currentRound) dot.classList.add("current");
    dotsEl.appendChild(dot);
  }
  $("#progress-label").textContent = `Round ${state.currentRound + 1} of 6`;
}

function showScoreDeltas(scores) {
  for (const key of ["revenue", "trust", "morale"]) {
    const delta = scores[key];
    if (delta === 0) continue;
    const el = $(`#${key}-delta`);
    el.textContent = (delta > 0 ? "+" : "") + delta;
    el.className = "metric-delta " + (delta > 0 ? "show-positive" : "show-negative");

    // Reset after animation
    setTimeout(() => {
      el.className = "metric-delta";
    }, 1500);
  }
}

// === GAME PHASES ===

function showSituation() {
  state.phase = "situation";
  const round = SCENARIO.rounds[state.currentRound];
  const content = $("#game-content");

  const situationHTML = round.situation
    .map((item, i) => renderSituationElement(item, i))
    .join("");

  const choicesHTML = round.choices
    .map(
      (c, i) => `
    <button class="choice-btn" data-choice="${i}">
      <div class="choice-letter">OPTION ${c.letter}</div>
      <div class="choice-title">${c.title}</div>
      <div class="choice-desc">${c.desc}</div>
    </button>`
    )
    .join("");

  content.innerHTML = `
    <h2 class="round-title">${round.title}</h2>
    ${situationHTML}
    <div class="choices-container">
      <div class="choices-header">// WHAT'S YOUR CALL?</div>
      ${choicesHTML}
    </div>`;

  updateScoreBar();

  // Attach choice handlers
  content.querySelectorAll(".choice-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleChoice(parseInt(btn.dataset.choice)));
  });

  // Scroll to top of content
  content.scrollTo?.(0, 0);
  window.scrollTo(0, 0);
}

function handleChoice(choiceIndex) {
  const round = SCENARIO.rounds[state.currentRound];
  const consequence = round.consequences[choiceIndex];
  const choice = round.choices[choiceIndex];

  // Record choice
  state.choices.push({
    roundIndex: state.currentRound,
    choiceIndex: choiceIndex,
  });

  // Highlight selected choice, disable all
  const btns = $$(".choice-btn");
  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === choiceIndex) {
      btn.classList.add("selected");
    }
  });

  // After brief delay, show consequence
  setTimeout(() => {
    showConsequence(consequence, choice, round);
  }, 600);
}

function showConsequence(consequence, choice, round) {
  state.phase = "consequence";
  const content = $("#game-content");

  const scoreChanges = [
    { label: "Revenue", value: consequence.scores.revenue },
    { label: "Trust", value: consequence.scores.trust },
    { label: "Morale", value: consequence.scores.morale },
  ];

  const changesHTML = scoreChanges
    .map((sc) => {
      const cls =
        sc.value > 0 ? "positive" : sc.value < 0 ? "negative" : "neutral";
      const prefix = sc.value > 0 ? "+" : "";
      return `<div class="score-change ${cls}">${sc.label} ${prefix}${sc.value}</div>`;
    })
    .join("");

  const isLastRound = state.currentRound >= SCENARIO.rounds.length - 1;
  const transitionHTML = round.transition
    ? `<div class="transition-text">${round.transition}</div>`
    : "";

  const btnText = isLastRound ? "See Results" : "Continue";

  content.innerHTML = `
    <div class="consequence-container">
      <h2 class="round-title">${round.title}</h2>
      <div class="consequence-card">
        <div class="consequence-label">// YOUR CHOICE: ${choice.title.toUpperCase()}</div>
        <div class="consequence-text">${consequence.text}</div>
        <div class="score-changes">${changesHTML}</div>
      </div>
      ${transitionHTML}
      <button class="btn-continue" id="btn-next">${btnText}</button>
    </div>`;

  // Apply score changes with delay for animation
  setTimeout(() => {
    showScoreDeltas(consequence.scores);
    state.scores.revenue = Math.max(0, Math.min(100, state.scores.revenue + consequence.scores.revenue));
    state.scores.trust = Math.max(0, Math.min(100, state.scores.trust + consequence.scores.trust));
    state.scores.morale = Math.max(0, Math.min(100, state.scores.morale + consequence.scores.morale));
    updateScoreBar();
  }, 300);

  // Next button
  $("#btn-next").addEventListener("click", () => {
    if (isLastRound) {
      showEndScreen();
    } else {
      state.currentRound++;
      showSituation();
    }
  });

  window.scrollTo(0, 0);
}

function showEndScreen() {
  state.phase = "end";
  showScreen("end-screen");

  const s = state.scores;
  const total = s.revenue + s.trust + s.morale;

  // Determine rating
  const rating = RATINGS.find((r) => total >= r.min) || RATINGS[RATINGS.length - 1];

  // Build recap
  const recapHTML = state.choices
    .map((c) => {
      const round = SCENARIO.rounds[c.roundIndex];
      const choice = round.choices[c.choiceIndex];
      return `
      <div class="recap-round">
        <div class="recap-round-num">R${c.roundIndex + 1}</div>
        <div class="recap-round-choice"><strong>${choice.title}</strong></div>
      </div>`;
    })
    .join("");

  const endContent = $("#end-content");
  endContent.innerHTML = `
    <div class="landing-header" style="justify-content:center">
      <div class="status-led pulse"></div>
      <span class="mono-text label-alert">MISSION COMPLETE</span>
    </div>

    <div class="end-rating-title">${rating.title}</div>
    <div class="end-rating-subtitle">${rating.desc}</div>

    <div class="end-total">Total Score: <span>${total}</span> / 300</div>

    <div class="end-scores">
      <div class="end-score-item">
        <div class="end-score-label">Revenue</div>
        <div class="end-score-bar-track"><div class="end-score-bar-fill revenue" id="end-revenue-bar"></div></div>
        <div class="end-score-value">${s.revenue}</div>
      </div>
      <div class="end-score-item">
        <div class="end-score-label">Trust</div>
        <div class="end-score-bar-track"><div class="end-score-bar-fill trust" id="end-trust-bar"></div></div>
        <div class="end-score-value">${s.trust}</div>
      </div>
      <div class="end-score-item">
        <div class="end-score-label">Morale</div>
        <div class="end-score-bar-track"><div class="end-score-bar-fill morale" id="end-morale-bar"></div></div>
        <div class="end-score-value">${s.morale}</div>
      </div>
    </div>

    <div class="recap-section">
      <div class="recap-title">Your Decisions</div>
      ${recapHTML}
    </div>

    <div class="closing-message">${CLOSING_MESSAGE}</div>

    <button class="btn-restart" id="btn-restart">&#8634; Play Again</button>
  `;

  // Animate score bars after a moment
  setTimeout(() => {
    $("#end-revenue-bar").style.width = s.revenue + "%";
    $("#end-trust-bar").style.width = s.trust + "%";
    $("#end-morale-bar").style.width = s.morale + "%";
  }, 200);

  // Restart
  $("#btn-restart").addEventListener("click", () => {
    state.teamName = "";
    state.currentRound = 0;
    state.scores = { revenue: 70, trust: 80, morale: 90 };
    state.choices = [];
    state.phase = "landing";
    $("#team-name").value = "";
    showScreen("landing-screen");
  });
}

// === INITIALIZATION ===

function init() {
  // Start button
  $("#start-btn").addEventListener("click", () => {
    const name = $("#team-name").value.trim();
    state.teamName = name || "Anonymous Squad";
    $("#display-team-name").textContent = `TEAM: ${state.teamName}`;
    showScreen("game-screen");
    showSituation();
  });

  // Also allow Enter key on team name input
  $("#team-name").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      $("#start-btn").click();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
