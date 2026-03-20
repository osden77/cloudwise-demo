# CloudWise — Claude Code Demo Brief
**Product Research & Demo Specification**
*Prepared: March 2026 | Author: Osden via Claude*

---

## 1. Product Overview

**CloudWise** (`cloudcostwise.io`) is an AI-powered AWS cloud cost optimisation SaaS built for SMBs, CTOs, engineering managers, and developers who own the bill but don't have time to become FinOps experts. It connects to AWS via a read-only IAM role and uses AI to detect waste, explain cost spikes in plain English, and — on the Agentic tier — execute approved remediations automatically.

**Tagline:** *"Never Get Surprised By An AWS Bill Again"*

**Key Claim:** Cut AWS costs by 15–30% (up to 85% in some scenarios), with average user savings of ~$2,400/year.

---

## 2. Core Product Features

### 2.1 AI Copilot (Natural Language Cost Q&A)
- Ask plain-English questions: *"Why did my bill spike last week?"*, *"What's my most expensive service?"*
- Returns structured, actionable answers in seconds (vs. 30-min Cost Explorer sessions)
- Every answer includes a *recommended fix*, not just diagnosis

### 2.2 Automated Waste Detection
- **130+ waste detectors** scanning 42+ AWS services
- Detects: idle EC2 instances (<5% CPU), orphaned EBS volumes, oversized RDS instances, unused load balancers, stale snapshots, and more
- Spike detection time: **< 6 hours**
- Avg detected waste shown on dashboard with dollar impact per item

### 2.3 Anomaly Detection & Alerts
- 24/7 cost monitoring
- Email + Slack alerts on unusual spending patterns
- 180-day cost history (Shield tier)

### 2.4 Agentic AI Remediation *(New — $199/yr tier)*
- AI generates a step-by-step remediation plan showing exactly what it will do
- **Human-in-the-loop**: nothing executes without explicit approval
- Approval via Dashboard, Slack, or Email
- **One-click rollback** — full undo of any action
- Isolated, time-limited IAM sessions (15 min, never cached)
- Audit log of every action taken

### 2.5 Air-Gapped Mode
- For teams with strict compliance requirements
- User runs a single export script in AWS CloudShell → downloads ZIP → uploads to CloudWise
- No IAM roles, no cross-account access
- Full 130+ waste detectors work in this mode

---

## 3. Pricing Tiers

| Tier | Price | Key Features |
|---|---|---|
| **Free** | $0/forever | 1 AWS account, basic cost analytics, no credit card |
| **Shield** | $99/year | Up to 5 accounts, anomaly detection, Slack/email alerts, 180-day history |
| **Agentic** | $199/year | Everything in Shield + AI remediation, one-click fixes, rollback, isolated IAM |

---

## 4. Target User Persona

- **Primary:** CTOs and engineering leads at growth-stage startups/SMBs getting their first meaningful AWS bills
- **Secondary:** Solo developers and indie makers who want cost insurance without FinOps expertise
- **Pain:** AWS bills are opaque, Cost Explorer is complex, and hiring a FinOps engineer is expensive
- **Trigger:** A surprise bill spike that wasn't caught until month-end

---

## 5. Demo Concept

### Goal
Build an **interactive browser-based demo** that simulates the CloudWise experience — a realistic mock dashboard a prospect can explore during a sales demo or self-serve trial. This is not a real integration; it uses synthetic/mock data.

### Demo Name
**"CloudWise Demo Experience"**

---

## 6. Demo Screens to Build

### Screen 1: Dashboard — Waste Analysis Overview
**Purpose:** Immediately show ROI at a glance.

**Components:**
- Header: account name, scan timestamp, "Live Scan" badge
- **Hero metric cards:**
  - Total Waste Detected: `$2,847/mo`
  - Potential Savings: `34%`
  - Spike Detection Time: `<6hr`
  - Waste Detectors Active: `130+`
- **Waste items list** (sortable table):
  - Idle EC2 Instances (3) — `$1,240/mo` — "Running but <5% CPU for 14+ days"
  - Orphaned EBS Volumes (7) — `$890/mo` — "Unattached for 30+ days"
  - Oversized RDS Instance — `$717/mo` — "db.r5.xlarge → db.r5.large recommended"
  - (3–4 more synthetic items to fill the list)
- **"View All 12 Recommendations"** CTA button
- Colour coding: red (high), amber (medium), green (resolved)

---

### Screen 2: AI Copilot Chat Interface
**Purpose:** Show the natural language Q&A experience.

**Components:**
- Chat panel with pre-loaded conversation:
  - **User:** "Why did my bill spike last week?"
  - **AI response:** Structured breakdown — EC2 +52%, RDS storage doubled, root cause identified, quick fix suggestion with estimated savings
- Suggested question chips (clickable):
  - "What's my most expensive service?"
  - "How can I reduce EC2 costs?"
  - "Show me orphaned resources"
  - "What would I save if I rightsized my RDS?"
- Typing input field with "Ask" button
- Each clicked chip fires a **mock AI response** (pre-scripted, realistic)
- Powered by **actual Claude API call** (Anthropic API in Artifact) for the free-text input field

---

### Screen 3: Agentic Remediation Workflow
**Purpose:** Show the "fix it for me" differentiator.

**Components:**
- Selected waste item: "Idle EC2 Instance — i-0abc123 — $1,240/mo"
- AI-generated remediation plan panel:
  - Step 1: Stop instance `i-0abc123` (c5.4xlarge, us-east-1a)
  - Step 2: Create EBS snapshot backup
  - Step 3: Tag with `cloudwise:stopped` + timestamp
  - Estimated saving: `$1,240/mo` / `$14,880/yr`
  - Risk level: Low ✅
- **Approve** (green) and **Reject** (red) buttons
- On Approve → animated "Executing..." state → "✅ Done — $1,240/mo saved"
- On Reject → item returns to queue with "Deferred" tag
- **Rollback** button appears post-execution with confirmation modal

---

### Screen 4: Cost Trends Chart
**Purpose:** Show visibility over time.

**Components:**
- Line chart: 90-day AWS spend history (mock data)
  - Annotations: spike event markers with hover tooltips explaining cause
  - Trend line showing post-CloudWise savings
- Service breakdown donut chart: EC2, RDS, S3, Lambda, Data Transfer
- Month-over-month delta badges
- Date range selector: 30d / 90d / 180d

---

### Screen 5: Alerts & Notifications Panel
**Purpose:** Show the "never be surprised" promise.

**Components:**
- Notification feed (mock):
  - 🔴 "Spike detected: EC2 costs up 52% — 3 hours ago"
  - 🟡 "Idle instance detected: i-0abc123 — 6 hours ago"
  - 🟢 "RDS rightsizing completed — yesterday"
- Alert configuration panel: toggle Email / Slack, set threshold ($, %)
- Slack channel selector (mock)

---

## 7. Technical Specification for Claude Code

### Stack
- **Framework:** React (single-file `.jsx` or Vite project)
- **Styling:** Tailwind CSS
- **Charts:** Recharts (line chart, donut chart)
- **Icons:** Lucide React
- **AI Integration:** Anthropic Claude API (for free-text Copilot input on Screen 2)

### Architecture
```
/cloudwise-demo
  ├── src/
  │   ├── App.jsx                  # Root — tab navigation between screens
  │   ├── components/
  │   │   ├── Dashboard.jsx        # Screen 1: Waste overview
  │   │   ├── AICopilot.jsx        # Screen 2: Chat interface
  │   │   ├── Remediation.jsx      # Screen 3: Agentic workflow
  │   │   ├── CostTrends.jsx       # Screen 4: Charts
  │   │   └── Alerts.jsx           # Screen 5: Notification feed
  │   ├── data/
  │   │   mockData.js              # Synthetic AWS cost/waste data
  │   └── api/
  │       claudeApi.js             # Anthropic API wrapper for Copilot
  ├── index.html
  ├── package.json
  └── tailwind.config.js
```

### Claude API Integration (Screen 2 — AI Copilot)
```javascript
// claudeApi.js
const SYSTEM_PROMPT = `You are CloudWise AI Copilot, an expert AWS FinOps assistant.
The user's AWS account has the following context:
- Current monthly spend: $8,350
- Last month spend: $6,210 (spike: +34%)
- Top services: EC2 ($4,100), RDS ($1,890), S3 ($820), Lambda ($340)
- Detected waste: $2,847/mo across 12 items
- 3 idle EC2 instances, 7 orphaned EBS volumes, 1 oversized RDS

Respond concisely with:
1. Direct answer to the question
2. Specific dollar amounts
3. A clear recommended action with estimated savings
Keep responses under 150 words. Use bullet points.`;

export async function askCopilot(userMessage) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }]
    })
  });
  const data = await response.json();
  return data.content[0].text;
}
```

### Mock Data Structure
```javascript
// mockData.js
export const wasteItems = [
  { id: 1, type: "EC2", label: "Idle EC2 Instances (3)", detail: "Running but <5% CPU for 14+ days", cost: 1240, severity: "high", service: "EC2" },
  { id: 2, type: "EBS", label: "Orphaned EBS Volumes (7)", detail: "Unattached for 30+ days", cost: 890, severity: "high", service: "EBS" },
  { id: 3, type: "RDS", label: "Oversized RDS Instance", detail: "db.r5.xlarge → db.r5.large recommended", cost: 717, severity: "medium", service: "RDS" },
  { id: 4, type: "EIP", label: "Unused Elastic IPs (4)", detail: "Not associated with running instances", cost: 87, severity: "low", service: "EC2" },
  { id: 5, type: "LB", label: "Idle Load Balancers (2)", detail: "0 requests in last 14 days", cost: 45, severity: "low", service: "ELB" },
];

export const costHistory = [
  // 90 days of mock daily spend — build array with realistic variance
  // Inject a spike at day 75 (+34%) to mirror the demo scenario
];

export const serviceBreakdown = [
  { name: "EC2", value: 4100, color: "#FF6B35" },
  { name: "RDS", value: 1890, color: "#4ECDC4" },
  { name: "S3", value: 820, color: "#45B7D1" },
  { name: "Lambda", value: 340, color: "#96CEB4" },
  { name: "Other", value: 1200, color: "#DDA0DD" },
];
```

---

## 8. Design Direction

### Colour Palette
- Background: `#0F172A` (dark navy) or `#F8FAFC` (light mode)
- Primary accent: `#3B82F6` (blue) — trust, technology
- Danger/waste: `#EF4444` (red)
- Warning: `#F59E0B` (amber)
- Success/saved: `#10B981` (green)
- Card backgrounds: `#1E293B` (dark) or `#FFFFFF` (light)

### UX Tone
- Professional but accessible — not enterprise-heavy
- Immediate value visible: dollar amounts prominent
- Status badges and colour coding throughout
- "One-click" interactions feel snappy and satisfying

---

## 9. Demo Flow (Pitch Sequence)

1. **Open Dashboard** → "Here's your waste at a glance — $2,847/mo being burned"
2. **Click into AI Copilot** → "Just ask it — no dashboards needed" → type question → get instant answer
3. **Jump to Remediation** → "Now let's fix it — one click, CloudWise does the rest"
4. **Show Cost Trends** → "Here's your 90-day trajectory before and after"
5. **Show Alerts** → "And this is how we caught it 6 hours after it started — not at month-end"

---

## 10. Claude Code Prompts

Use the following prompts sequentially with Claude Code:

### Prompt 1 — Scaffold
```
Read CLOUDWISE_DEMO_BRIEF.md. Create a Vite + React + Tailwind project called cloudwise-demo 
that implements a 5-screen tabbed demo application for the CloudWise cloud cost optimisation product. 
Use the mock data structure and component architecture described in the brief. Start with the 
App.jsx shell and mockData.js only. Do not build screens yet.
```

### Prompt 2 — Dashboard Screen
```
Build the Dashboard component (Screen 1) as described in the brief. Include the 4 hero metric cards, 
the waste items table with severity colour coding, and a total savings call-to-action. 
Use Tailwind dark theme (#0F172A background). Use Lucide icons for visual polish.
```

### Prompt 3 — AI Copilot Screen
```
Build the AICopilot component (Screen 2). Include the chat interface with pre-loaded conversation, 
4 suggested question chips that trigger mock responses, and a free-text input that calls the 
Anthropic Claude API using the system prompt in the brief. Handle loading state and error gracefully.
```

### Prompt 4 — Remediation Screen
```
Build the Remediation component (Screen 3). Show the selected waste item, the AI-generated 
remediation plan, Approve/Reject buttons with animated execution state, a success confirmation 
panel with savings summary, and a Rollback button with confirmation modal.
```

### Prompt 5 — Charts & Alerts
```
Build CostTrends (Screen 4) using Recharts: a line chart with 90-day mock spend data including 
a spike annotation, and a donut chart of service breakdown. Then build Alerts (Screen 5) 
with a notification feed and mock alert configuration panel. Wire all 5 screens into App.jsx tabs.
```

### Prompt 6 — Polish
```
Review the full cloudwise-demo app. Apply consistent spacing, typography, and colour usage 
across all screens. Add subtle transitions between tabs. Ensure the app looks polished 
enough for a live sales demo. Test that the Claude API Copilot integration works end-to-end.
```

---

## 11. Files to Deliver

- [ ] `cloudwise-demo/` — full runnable Vite project
- [ ] `README.md` — setup instructions (npm install, npm run dev, API key config)
- [ ] `DEMO_SCRIPT.md` — 5-minute live demo narration guide

---

## 12. Reference Links

- Product: https://cloudcostwise.io
- Docs: https://docs.cloudcostwise.io
- Pricing: https://cloudcostwise.io/pricing
- Security: https://cloudcostwise.io/security
- Air-Gapped Mode: https://cloudcostwise.io/air-gapped

---

*End of Brief*
