# Mission Control: AI Incident Response Workshop Game

## Overview
A self-guided, interactive choose-your-own-adventure web game for the Women in Tech Conference (March 28, 2026). Groups of 4-5 sit together, open the site on one device, and work through a simulated e-commerce AI incident — making decisions at each stage and seeing consequences play out.

## Tech Stack
- **Static site**: HTML + CSS + vanilla JS (no framework, no build step, no backend)
- **Single folder**: index.html, style.css, game.js
- **Deployment**: Can be opened as a local file OR hosted on GitHub Pages / Netlify / Vercel
- **Mobile-first**: Responsive, works great on a phone screen since that's what most groups will use

## Design Aesthetic
- Dark mode "ops dashboard" feel — dark backgrounds (#0a0a0f, #12121a), neon accent colors (green for healthy, amber for warning, red for critical)
- Monospace fonts for that terminal/monitoring vibe mixed with clean sans-serif for readability
- Fake monitoring elements: status bars, metric counters, alert banners
- Subtle animations: pulsing alerts, score bar transitions, typing effects for "incoming messages"
- Must feel immersive — like you're actually in an incident war room

## Game Flow

### Landing Page
- Title: game name + brief tagline
- "Enter Team Name" input field
- Big "Start Mission" button
- Brief instructions: "You're the on-call team for ShopFlash, an AI-powered e-commerce platform. A merchant's flash sale just went viral. Work together to navigate the crisis. Every decision has consequences."

### Score System (tracked throughout)
Three metrics displayed as bars/gauges at the top of every screen:
- **Store Revenue** (starts at 70/100) — represents the merchant's business health
- **Customer Trust** (starts at 80/100) — public/user perception
- **Team Morale** (starts at 90/100) — your team's energy and cohesion

### Round Structure (6 rounds)
Each round has:
1. **Situation briefing** — narrative text + fake UI elements (Slack messages, monitoring graphs, tweets, emails)
2. **Three choices** — each with a short label and 1-line description
3. **Consequence reveal** — after choosing, show what happened + score changes with brief explanation
4. **Transition** — "Meanwhile..." leading into next round

---

## THE SCENARIO: ShopFlash AI Crisis

### Context (shown on landing/intro)
ShopFlash is an AI-powered e-commerce platform (think Shopify). You recently launched three AI features:
- **AI Product Descriptions**: Auto-generates compelling product copy for merchants
- **SmartBot**: AI customer service chatbot that handles order questions
- **RecEngine**: Personalized product recommendations powered by ML

Your biggest merchant, "Urban Threads" ($2M/year account), is running a flash sale that just went viral on TikTok. Traffic is 100x normal. It's 9 PM on a Thursday. Your team just got paged.

Your roles: Incident Commander (leads decisions), Investigator (digs into technical details), Communicator (handles stakeholders), Decision-Maker (weighs trade-offs). Discuss as a team, decide together.

---

### ROUND 1: "The First Alert"

**Situation screen:**
- Fake monitoring dashboard showing response time graph spiking from 200ms to 8000ms
- Fake PagerDuty alert: "CRITICAL: p99 latency > 5s on storefront-api"
- Fake Slack message from automated monitoring: "🚨 Urban Threads storefront response time degraded. 47 customer complaints in the last 10 minutes."
- A tweet from a user: "trying to buy from @UrbanThreads flash sale and the site is SO slow wtf 😭"

**Choices:**
A) **Scale up servers immediately** — "Throw resources at it. More servers = more capacity. We can figure out why later."
B) **Investigate root cause first** — "Let's not burn money blindly. Pull up the dashboards, find the bottleneck, then act."
C) **Disable the AI RecEngine to reduce load** — "The recommendation engine is probably hammering the database. Kill it to buy time."

**Consequences:**
- A) Revenue +5 (faster response helps sales), Trust +0, Morale -10 (team feels like they're firefighting blind, and the bill is going to be huge). "Servers are scaling... but you're spending $500/hour on extra compute and you still don't know WHY it's slow. The extra capacity helps for now, but for how long?"
- B) Revenue -10 (took 15 minutes to investigate while site was slow, lost sales), Trust -5 (users still frustrated), Morale +5 (team feels informed and in control). "You found it: the RecEngine is making 10x more DB queries per request than expected under this load. Now you know. But those 15 minutes cost the merchant real money."
- C) Revenue -5 (recommendations drive 20% of sales, they're gone now), Trust +5 (site is fast again, users happy), Morale +0 (quick fix but feels hacky). "Site snaps back to normal in seconds. Customers are happy. But the merchant's conversion rate just dropped 20% because personalized recommendations are gone during their biggest sale ever."

---

### ROUND 2: "SmartBot Goes Rogue"

**Situation screen:**
- Fake Slack thread: engineer posts "uhh has anyone seen what SmartBot is saying to customers?"
- Screenshot of chatbot conversation: Customer asks "Is the vintage denim jacket still available in medium?" SmartBot responds: "Yes! We have 12 in stock at $45.99!" (Real status: SOLD OUT, price was $89.99)
- Another chatbot screenshot: "Your order #4821 has been shipped!" (It hasn't.)
- Counter showing: "SmartBot handled 340 conversations in last hour. Estimated 30% contain incorrect information."

**Choices:**
A) **Kill SmartBot, switch to static FAQ page** — "Pull the plug. Replace it with a simple FAQ page and a 'high volume' banner. No AI, no risk."
B) **Add a disclaimer and keep it running** — "Put up a banner: 'Responses may be inaccurate during high traffic.' Better than nothing."
C) **Deploy team to manually monitor SmartBot responses** — "Have two people watch the chatbot in real-time and correct bad responses as they happen."

**Consequences:**
- A) Revenue -5 (some customers can't get quick answers, abandon carts), Trust +10 (no more wrong information going out), Morale +5 (clean decision, team can focus on other issues). "SmartBot is offline. The FAQ page isn't glamorous, but it's honest. A few customers leave because they couldn't get a quick answer, but nobody's getting lied to anymore."
- B) Revenue +0, Trust -15 (customers see disclaimer, feel the company doesn't have its act together, some still get wrong info), Morale -5 (feels like you're passing the problem to users). "The disclaimer helps legally, but customers are screenshotting the wrong prices next to the disclaimer banner. It's becoming a meme. 'ShopFlash: where the AI lies but at least they warn you first 💀'"
- C) Revenue +0, Trust +0 (some corrections happen but you can't catch everything at this volume), Morale -15 (two engineers are now doing mind-numbing work at 10 PM, and errors still slip through). "Your team is trying their best, but at 340 conversations per hour, they're catching maybe half the errors. They're exhausted and frustrated. One of them Slacks you: 'this is not sustainable.'"

---

### ROUND 3: "The Merchant Escalation"

**Situation screen:**
- Fake email from "Jordan Chen, CEO of Urban Threads" to "ShopFlash CEO": Subject: "URGENT — Your platform is costing me thousands"
- Email body: "Our flash sale was supposed to do $200K tonight. We're at $80K and dropping. Your AI recommended sold-out products, your chatbot quoted wrong prices, and my customers are furious. I have a call with [Competitor Platform] on Monday. Fix this or we're done."
- Fake Slack from your CEO to your team channel: "Team — just got this from Urban Threads. This is a top account. What's our plan? I need something I can respond with in 30 minutes."
- Metric overlay: Revenue is ticking down in real-time

**Choices:**
A) **Incident Commander calls Urban Threads directly** — "Get Jordan on the phone now. Be transparent about what happened, give a realistic ETA for the fix, and show them we're taking this seriously."
B) **CEO sends a polished apology email with a credit** — "Have the CEO respond with empathy, a $10K platform credit, and a promise to follow up with a full report tomorrow."
C) **Fix first, communicate after** — "Actions speak louder than words. Get everything working perfectly, THEN reach out with good news instead of promises."

**Consequences:**
- A) Revenue +5 (Jordan appreciates the honesty and gives you 2 more hours before escalating), Trust +10 (direct human contact builds trust), Morale +10 (team feels like leadership has their back, the IC is doing their job well). "Jordan is still frustrated but says: 'Thank you for calling. Nobody ever calls. Give me an update by midnight and we'll see.' Your team feels heard too — the IC is shielding them from the chaos above."
- B) Revenue +5 (credit softens the blow), Trust +5 (professional response, but feels corporate), Morale +0 (team didn't get to demonstrate their work, feels like it was handled 'above them'). "Jordan responds: 'Thanks for the credit but I need to know what happened technically. My CTO is asking questions I can't answer.' It bought time but didn't build real trust."
- C) Revenue -15 (30 minutes of silence while Jordan stews — they start drafting the competitor email), Trust -10 (silence = they don't care), Morale -5 (team is heads-down but anxious about the lack of communication). "By the time you reach out, Jordan has already emailed two competitors. 'If you had just called me an hour ago, I wouldn't be having these conversations.' Silence was the worst option."

---

### ROUND 4: "The Viral Moment"

**Situation screen:**
- Fake tweet from @TechReporter (verified, 89K followers): Screenshot of SmartBot saying "Your order has been shipped to the moon 🌙" with caption: "AI in e-commerce is NOT ready. This is @ShopFlash's chatbot during a live sale. Thread 🧵👇"
- Thread continues: "Merchant tells me they've lost over $100K tonight due to AI errors. More merchants coming forward in DMs."
- Quote tweets and replies flooding in: "this is why I don't trust AI with my money" / "ShopFlash is cooked 💀" / "I literally got charged the wrong price"
- Your PR team Slacks: "We're getting press inquiries. CNN Business wants a comment. What do we say?"

**Choices:**
A) **Respond publicly with full transparency** — "Post a public thread: 'We identified an issue with our AI systems during unprecedented traffic. Here's exactly what happened, what we've done, and what we're doing to prevent it.' Own it."
B) **Stay quiet online, fix everything, respond tomorrow** — "Don't engage with the viral moment. Fix the issues, let it blow over, and put out a thoughtful blog post in the morning."
C) **Take SmartBot offline with a public statement** — "Post: 'We've taken our AI assistant offline to ensure customer accuracy. We'll bring it back when it meets our standards.' Then go dark."

**Consequences:**
- A) Revenue +5 (transparency attracts some positive attention, people respect honesty), Trust +15 (the tech community loves a good honest post-mortem — your thread goes viral for the RIGHT reasons), Morale +10 (team is proud of the response, feels like a company that owns its mistakes). "Your transparency thread gets 2x the engagement of the original negative tweet. Replies shift from 'ShopFlash is trash' to 'respect for owning this publicly.' A Senior Engineer from another company quote-tweets: 'This is how you handle an incident. Take notes.'"
- B) Revenue -5 (the story runs without your side of it — journalist writes the narrative for you), Trust -10 (silence looks like hiding), Morale -5 (team sees the coverage and feels helpless — 'why aren't we saying anything?'). "By morning, the story has been picked up by 3 outlets. Without your input, the narrative is 'AI startup fails spectacularly, stays silent.' Your blog post feels like damage control, not leadership."
- C) Revenue +0, Trust +5 (taking it offline shows accountability, but the statement is vague), Morale +0 (safe move, but nobody feels inspired). "The statement is fine. It stops the bleeding. But 'going dark' means the journalist fills in the blanks. It's not a disaster, but it's a missed opportunity to turn a crisis into a credibility moment."

---

### ROUND 5: "The Fix"

**Situation screen:**
- Fake Slack from Lead Engineer: "Found the root cause. The RecEngine's ML model was re-querying the product database on every single recommendation request instead of using the cache. Under normal traffic, no problem. Under 100x traffic, it created a cascading failure that also corrupted SmartBot's context window with stale data."
- Diagram showing the cascade: High traffic → DB connection pool exhausted → Stale cache served to SmartBot → Wrong prices/availability
- Three proposed fixes on a fake "Incident Response" doc
- Clock showing it's now 11:30 PM, the flash sale was supposed to run until midnight

**Choices:**
A) **Deploy a query rate limiter (hotfix)** — "Cap RecEngine to 100 queries/sec. Recommendations will be slower and less personalized, but the DB stops melting. Ship it in 10 minutes."
B) **Spin up a read replica database** — "Add a separate database for RecEngine reads. Full fix, full performance. But it takes 30-40 minutes and there's a small risk of downtime during the switchover."
C) **Switch RecEngine to async mode** — "Recommendations load after the page, not during. Users see 'Loading recommendations...' for a second, but the core shopping experience is instant. 20-minute deploy."

**Consequences:**
- A) Revenue -5 (recommendations are degraded for the last 30 min of the sale — less personalization means lower conversion), Trust +5 (site is stable and fast), Morale +5 (quick win, team can breathe). "The hotfix ships clean. Site stabilizes. Recommendations are basic but functional. The sale's last 30 minutes run smoothly. Your team finally exhales."
- B) Revenue +10 (if it works — full performance restored for the final push), Trust +5, Morale -10 (team is terrified of the switchover — one engineer says 'if this goes wrong at 11:45 PM during a live sale, we're done'). "The replica spins up... switchover begins... 45 seconds of elevated errors... and it's live. Full performance. The last 20 minutes of the sale are the best of the night. But your team aged 5 years in those 45 seconds."
- C) Revenue +0 (slight UX degradation but core shopping works great), Trust +10 (page loads are instant — customers feel the improvement immediately), Morale +10 (elegant solution, team feels smart, reasonable deploy risk). "Users see 'Loading your picks...' for 1.5 seconds while the rest of the page is buttery smooth. Conversion actually ticks UP because the fast page load reduces bounce rate. Your lead engineer Slacks: 'honestly this should be how it works all the time.'"

---

### ROUND 6: "The Morning After"

**Situation screen:**
- It's 9 AM Friday. The flash sale ended at midnight. Final numbers are in.
- Fake dashboard: Urban Threads Flash Sale Results — revenue chart showing the dip and recovery
- Slack message from Jordan Chen: "Last night was rough but I appreciate how your team handled it. Let's talk Monday."
- Your CEO: "Good work team. We need a plan for what we tell customers, the board, and the public. What's the move?"
- Your team in Slack: mix of tired emojis, "we did it," and "please let me sleep"

**Choices:**
A) **Publish a detailed public post-mortem** — "Full transparency: what broke, why, how you fixed it, and what you're changing. Share it on your engineering blog and send it to Urban Threads."
B) **Internal retrospective only, private update to merchant** — "Do a thorough internal retro. Share findings with Urban Threads privately. No public post — why air dirty laundry?"
C) **Call Urban Threads first, then decide about public comms together** — "Walk Jordan through everything on a call. Ask what they'd want to see publicly. Make the merchant a partner in the response, not a victim of it."

**Consequences:**
- A) Revenue +5 (engineering blog post gets picked up positively, attracts new merchants who value transparency), Trust +15 (public post-mortems are gold in tech — it becomes a hiring tool too), Morale +10 (team sees their hard work documented and celebrated publicly). "The post-mortem goes semi-viral in tech circles. 'ShopFlash's incident response is better than most companies 10x their size.' Three merchants reach out saying they want to switch TO your platform because of how you handled it."
- B) Revenue +0, Trust +0 (missed opportunity — the public narrative stays negative from last night), Morale +5 (retro is valuable internally but the team doesn't get external recognition). "The internal retro surfaces great improvements. But the last public memory of ShopFlash is the 'shipped to the moon' tweet. Without a counter-narrative, that's the story."
- C) Revenue +10 (Jordan becomes an advocate — tells other merchants ShopFlash has the best support), Trust +10 (merchant partnership strengthens trust on both sides), Morale +10 (team sees the relationship repair as a win, feels like the hard night mattered). "Jordan is impressed. 'No platform has ever walked me through an incident like this. Let's do a joint case study.' Urban Threads renews for 2 years. Your team sees the direct impact of their 3 AM work."

---

## End Screen

### Score Reveal
- Show final scores for all three metrics as animated bars
- Show breakdown of choices per round

### Rating System (based on total score across all three metrics)
- **450+**: "Chief Incident Officer" — "You navigated the crisis like a seasoned pro. Your team trusts you, your merchant loves you, and the internet respects you."
- **380-449**: "Crisis Captain" — "Strong decisions under pressure. A few rough patches but you kept the ship afloat and your team intact."
- **300-379**: "Firefighter" — "You put out the fires, but got a few burns along the way. The good news? You learned a LOT tonight."
- **Below 300**: "Chaos Agent" — "It was a rough night. But here's the thing — the best incident responders got there by surviving nights exactly like this. You'll be better next time."

### Closing Message
"In real tech companies, incidents like this happen all the time. The best teams aren't the ones who never fail — they're the ones who communicate, collaborate, and learn. Tonight, you practiced all three. Nice work. 🚀"

---

## Visual/UI Specifications

### Color Palette
- Background: #0a0a0f (near-black), #12121a (cards/panels)
- Primary accent: #00ff88 (healthy green, neon)
- Warning: #ffaa00 (amber)
- Critical: #ff3355 (red)
- Text: #e0e0e0 (primary), #888 (secondary)
- Card borders: 1px solid #1e1e2e

### Typography
- Headings: 'Space Grotesk' or 'Inter' (clean, modern)
- Body: 'Inter' or system sans-serif
- Code/alerts/monitoring: 'JetBrains Mono' or 'Fira Code' (monospace)

### Key UI Elements
- **Score bars**: Three horizontal bars at top of every game screen, color-coded (green/amber/red based on value), with smooth CSS transitions when scores change
- **Situation panels**: Dark cards with left border accent color (green/amber/red based on severity), containing the fake Slack messages/tweets/emails
- **Choice buttons**: Large, tappable (mobile-first), with hover/active states, subtle glow effect
- **Consequence reveal**: Slide-in animation, score changes shown as "+10" / "-5" floating numbers
- **Fake UI elements**: Styled to look like realistic Slack messages, tweets, email previews, and monitoring dashboards (simplified but recognizable)
- **Progress indicator**: "Round 2 of 6" with dots or a progress bar

### Animations
- Score bar transitions: smooth 0.5s ease
- Card entrances: fade-in + slight slide-up
- Alert pulse: subtle glow animation on critical alerts
- Choice selection: brief highlight before consequence reveal
- Typing effect for "incoming" Slack messages (optional, adds immersion)

### Mobile-First Layout
- Single column layout
- Large tap targets for choices (min 48px height)
- Scores always visible at top (sticky)
- Scrollable situation content
- No horizontal scrolling

---

## File Structure
```
mission-control-game/
  index.html      — single page, all game screens rendered dynamically
  style.css       — all styles, dark theme, responsive
  game.js         — game engine: state management, rendering, transitions, score tracking
```

All game content (scenarios, choices, consequences, scores) should be defined as a data structure in game.js for easy editing.

## Key Implementation Notes
- No build step — open index.html in a browser and it works
- No external dependencies except Google Fonts (Space Grotesk, JetBrains Mono)
- All state in memory (no localStorage needed — it's a one-session game)
- CSS transitions for all score changes and screen swaps
- Consequence screen should show score deltas with color (+green, -red) before transitioning to the updated bars
