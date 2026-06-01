# JanPulse — AI-Powered Political Intelligence Platform
## Product Requirements Document v1.0
### Prepared for: AI Copilot Development

---

## 1. Executive Summary

**Product Name:** JanPulse  
**Tagline:** *The Pulse of Your Constituency. Always On.*  
**Type:** B2B SaaS — Political Analytics & Campaign Intelligence  
**Primary Stack:** Node.js + Express (API server), React + Vite (Frontend), PostgreSQL (primary DB), Redis (cache + pub/sub), Socket.io (real-time streaming), Recharts + D3.js (data visualizations)  
**Deployment Target:** Cloud (AWS / GCP), TV-display ready (1080p / 4K fullscreen mode)

---

## 2. Problem Statement

Indian politicians and their campaign teams operate with fragmented, siloed information:
- Social media managers track Twitter in isolation
- PR teams manually monitor news
- Ground workers bring anecdotal reports with no structured format
- There is no unified, real-time intelligence layer

**JanPulse solves this** by aggregating Reddit, Twitter/X, RSS news feeds, YouTube, Google Trends, and open government APIs into one beautiful, real-time political command center — deployable on desktops, mobiles, and large office TVs.

---

## 3. Target Users

| Persona | Role | Core Need |
|---|---|---|
| Politician | MP / MLA / CM | What do voters think of me right now? |
| Campaign Manager | Senior Ops | Monitor narratives, detect crises early |
| Social Media Team | Comms | Post performance, content optimization |
| Party War Room | State / National | Cross-constituency aggregate view |
| PR Advisor | Consultant | Sentiment reporting, talking points |

---

## 4. Core Features

### 4.1 Mention Intelligence Feed
- Aggregate all mentions of the politician's name (and aliases) across:
  - Twitter/X (via X API v2 / RapidAPI Twitter)
  - Reddit (via Reddit API — `r/india`, `r/[city]`, `r/[state]politics`, etc.)
  - RSS News Feeds (The Hindu, NDTV, Times of India, regional outlets)
  - YouTube comments (via YouTube Data API v3)
  - Google News RSS
- Each mention card shows: source, platform icon, timestamp, snippet, sentiment badge (Positive / Negative / Neutral), engagement count
- Infinite scroll + real-time append via Socket.io
- Filters: platform, sentiment, date range, keyword

### 4.2 Sentiment Analysis Engine
- Run NLP sentiment classification on every ingested item
- Use one of:
  - OpenAI GPT-4o-mini (cost-effective, accurate for Indian political context)
  - Google Cloud Natural Language API
  - HuggingFace `cardiffnlp/twitter-roberta-base-sentiment` (self-hosted option)
- Output: positive / negative / neutral score (0–100) per item
- Aggregate into a **Sentiment Score** (0–100) per politician per time window (1h, 24h, 7d, 30d)
- Store historical scores for trend charting

### 4.3 Constituency Issue Radar
- NLP topic extraction from all mentions in the politician's constituency
- Cluster into issue categories: Infrastructure, Water, Power, Employment, Safety, Education, Health, Corruption, Environment
- Display as: issue heatmap, ranked list with volume + sentiment, trending tags
- Surface "emerging issues" (topics spiking > 2x baseline in last 6 hours)
- Data sources: local news RSS + Reddit + Twitter geo-tagged posts

### 4.4 Viral Talk Tracker
- Identify posts/threads/articles about this politician that are gaining velocity
- Virality score = engagement growth rate (not absolute volume)
- Show top 10 viral items in last 24h, 7d
- Alert system: notify campaign team (email / Slack webhook) when a viral item is detected

### 4.5 Social Media Analytics
- Connect politician's own accounts: Twitter/X, Facebook, Instagram, YouTube, Koo
- Per-post analytics: impressions, reach, likes, shares, comments, saves
- Aggregate daily/weekly performance charts
- Response Bias: out of all replies to the politician's posts, what % are positive / negative / neutral
- Best performing post types, best performing time windows
- Follower growth trend

### 4.6 Opposition & Party Monitor
- Track mentions of: rival politicians, opposition party keywords, party alliance keywords
- Compare politician's sentiment score vs. top rivals in same constituency
- Party-level sentiment (e.g., BJP, INC, DMK, TVK, AAP) — nationally and by state

### 4.7 National Issue Pulse
- India-wide trending political topics (not constituency-specific)
- Pulled from: Google Trends India, Twitter India trends, top RSS headlines
- Suggest "talking points" — issues the politician should address to stay relevant
- Filter by: state, national, party-relevant

### 4.8 Campaign Analytics Module
- Track campaign events (rallies, press conferences, interviews) as entities
- Before/after sentiment delta per event
- Reach estimation per event
- Campaign hashtag performance
- Media coverage volume per week

### 4.9 TV Display Mode
- Full-screen, auto-rotating dashboard view optimized for 1080p / 4K TVs
- Panels rotate every 30–60 seconds (configurable)
- Dark theme, large typography, high contrast
- No user interaction required — passive display
- QR code in corner to open on mobile for interactive drill-down
- Accessible at `/tv/:politicianSlug` route

### 4.10 Multi-Politician Workspace
- One account can manage multiple politician profiles
- Switch between profiles from a sidebar
- Each profile has independent data pipelines, feeds, and dashboards
- Role-based access: owner, editor, viewer

---

## 5. Technical Architecture

### 5.1 System Overview

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT LAYER                     │
│  React + Vite SPA  │  TV Display Mode  │  Mobile    │
└─────────────────────────┬───────────────────────────┘
                          │ REST + WebSocket
┌─────────────────────────▼───────────────────────────┐
│                   API GATEWAY                       │
│            Node.js + Express (main server)          │
│  Auth (JWT + refresh)  │  Rate limiting  │  CORS    │
└──────┬──────────┬──────────┬──────────┬────────────┘
       │          │          │          │
  ┌────▼───┐ ┌───▼────┐ ┌───▼────┐ ┌───▼──────┐
  │ Feed   │ │Sentiment│ │Analytics│ │Real-time │
  │Ingestion│ │ Engine │ │ Engine  │ │ Socket.io│
  └────┬───┘ └───┬────┘ └───┬────┘ └───┬──────┘
       │          │          │          │
┌──────▼──────────▼──────────▼──────────▼──────┐
│              DATA LAYER                       │
│   PostgreSQL (primary)  │  Redis (cache)      │
│   Bull/BullMQ (job queues for ingestion)      │
└──────────────────────────────────────────────┘
```

### 5.2 Backend — Node.js + Express

**Project structure:**
```
/server
  /src
    /routes         # Express route handlers
      auth.js
      politicians.js
      feed.js
      analytics.js
      sentiment.js
      tv.js
    /services
      feedIngestion.js      # Twitter, Reddit, RSS, YouTube
      sentimentService.js   # NLP classification
      trendsService.js      # Google Trends + Twitter trends
      alertService.js       # Viral alerts + Slack webhooks
      cacheService.js       # Redis helpers
    /workers
      ingestionWorker.js    # BullMQ worker for feed jobs
      sentimentWorker.js    # BullMQ worker for NLP jobs
    /models
      politician.js
      mention.js
      sentimentScore.js
      post.js
      issue.js
    /middleware
      auth.js
      rateLimit.js
      errorHandler.js
    /config
      db.js               # PostgreSQL (pg / knex)
      redis.js
      queues.js
    app.js
    server.js
  .env
  package.json
```

**Key dependencies:**
```json
{
  "express": "^4.18",
  "pg": "^8.11",
  "knex": "^3.1",
  "redis": "^4.6",
  "bullmq": "^5.0",
  "socket.io": "^4.7",
  "axios": "^1.6",
  "rss-parser": "^3.13",
  "openai": "^4.20",
  "jsonwebtoken": "^9.0",
  "bcryptjs": "^2.4",
  "dotenv": "^16.3",
  "node-cron": "^3.0",
  "winston": "^3.11",
  "joi": "^17.11",
  "cors": "^2.8",
  "helmet": "^7.1",
  "express-rate-limit": "^7.1"
}
```

### 5.3 Frontend — React + Vite

**Project structure:**
```
/client
  /src
    /pages
      Landing.jsx          # Public marketing page
      Login.jsx
      Dashboard.jsx        # Main analytics dashboard
      TVMode.jsx           # /tv/:slug — fullscreen TV display
      Profile.jsx          # Politician profile setup
      Settings.jsx
    /components
      /dashboard
        MentionFeed.jsx        # Real-time mention stream
        SentimentGauge.jsx     # Live sentiment score dial
        ConstituencyRadar.jsx  # Issue heatmap / radar
        ViralTracker.jsx       # Viral content cards
        SocialStats.jsx        # Own posts analytics
        NationalPulse.jsx      # India-wide trending topics
        SentimentTimeline.jsx  # Historical sentiment line chart
        TopicCloud.jsx         # Word cloud of trending topics
        OppositionComparison.jsx
      /tv
        TVCarousel.jsx         # Auto-rotating panel display
        TVSentimentPanel.jsx
        TVMentionsPanel.jsx
        TVIssuesPanel.jsx
        TVViralPanel.jsx
      /shared
        PoliticianSwitcher.jsx
        AlertBanner.jsx
        PlatformBadge.jsx
        SentimentBadge.jsx
    /hooks
      useSocket.js
      usePolitician.js
      useSentiment.js
    /store
      politicianStore.js    # Zustand
      feedStore.js
    /api
      client.js             # Axios instance
      politicians.js
      feed.js
      analytics.js
    /styles
      globals.css
      tv.css
    App.jsx
    main.jsx
  vite.config.js
  tailwind.config.js
```

**Key dependencies:**
```json
{
  "react": "^18.2",
  "react-router-dom": "^6.20",
  "recharts": "^2.10",
  "d3": "^7.8",
  "socket.io-client": "^4.7",
  "zustand": "^4.4",
  "axios": "^1.6",
  "@tanstack/react-query": "^5.8",
  "framer-motion": "^10.16",
  "tailwindcss": "^3.4",
  "lucide-react": "^0.303",
  "react-chartjs-2": "^5.2",
  "d3-cloud": "^1.2"
}
```

### 5.4 Database Schema (PostgreSQL)

```sql
-- Core entities
CREATE TABLE politicians (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  aliases TEXT[],                        -- alternate spellings / languages
  party VARCHAR(100),
  constituency VARCHAR(200),
  state VARCHAR(100),
  position VARCHAR(200),
  photo_url TEXT,
  twitter_handle VARCHAR(100),
  facebook_page VARCHAR(200),
  instagram_handle VARCHAR(100),
  youtube_channel_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Raw ingested mentions
CREATE TABLE mentions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id UUID REFERENCES politicians(id),
  platform VARCHAR(50) NOT NULL,         -- twitter|reddit|news|youtube|rss
  external_id VARCHAR(500),              -- platform's own post ID
  author VARCHAR(200),
  content TEXT NOT NULL,
  url TEXT,
  engagement_count INTEGER DEFAULT 0,   -- likes+shares+comments
  sentiment VARCHAR(20),                 -- positive|negative|neutral
  sentiment_score DECIMAL(5,2),         -- 0-100
  topics TEXT[],                         -- NLP-extracted topic tags
  published_at TIMESTAMPTZ,
  ingested_at TIMESTAMPTZ DEFAULT NOW(),
  is_viral BOOLEAN DEFAULT FALSE,
  UNIQUE(platform, external_id)
);

-- Aggregated sentiment over time windows
CREATE TABLE sentiment_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id UUID REFERENCES politicians(id),
  window_start TIMESTAMPTZ NOT NULL,
  window_end TIMESTAMPTZ NOT NULL,
  window_type VARCHAR(20),               -- 1h|24h|7d|30d
  positive_count INTEGER DEFAULT 0,
  negative_count INTEGER DEFAULT 0,
  neutral_count INTEGER DEFAULT 0,
  overall_score DECIMAL(5,2),
  total_mentions INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Issue tracking per constituency
CREATE TABLE constituency_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id UUID REFERENCES politicians(id),
  issue_category VARCHAR(100),           -- infrastructure|water|power|health|etc
  issue_label VARCHAR(300),
  mention_count INTEGER DEFAULT 0,
  sentiment_score DECIMAL(5,2),
  is_emerging BOOLEAN DEFAULT FALSE,
  first_seen TIMESTAMPTZ,
  last_seen TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Own social posts analytics
CREATE TABLE social_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  politician_id UUID REFERENCES politicians(id),
  platform VARCHAR(50),
  external_id VARCHAR(500),
  content TEXT,
  media_url TEXT,
  impressions BIGINT DEFAULT 0,
  reach BIGINT DEFAULT 0,
  likes INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  response_sentiment_positive INTEGER DEFAULT 0,
  response_sentiment_negative INTEGER DEFAULT 0,
  response_sentiment_neutral INTEGER DEFAULT 0,
  published_at TIMESTAMPTZ,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users / accounts
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(300) UNIQUE NOT NULL,
  password_hash VARCHAR(300) NOT NULL,
  name VARCHAR(200),
  role VARCHAR(50) DEFAULT 'viewer',    -- owner|editor|viewer
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User-politician access mapping
CREATE TABLE user_politicians (
  user_id UUID REFERENCES users(id),
  politician_id UUID REFERENCES politicians(id),
  role VARCHAR(50) DEFAULT 'viewer',
  PRIMARY KEY (user_id, politician_id)
);

-- Indexes
CREATE INDEX idx_mentions_politician_time ON mentions(politician_id, published_at DESC);
CREATE INDEX idx_mentions_sentiment ON mentions(politician_id, sentiment);
CREATE INDEX idx_mentions_platform ON mentions(politician_id, platform);
CREATE INDEX idx_snapshots_politician_window ON sentiment_snapshots(politician_id, window_start DESC);
CREATE INDEX idx_issues_politician ON constituency_issues(politician_id, mention_count DESC);
```

---

## 6. Data Ingestion Pipeline

### 6.1 Feed Sources & Cadence

| Source | API / Method | Refresh Rate | Notes |
|---|---|---|---|
| Twitter/X | X API v2 Search Recent | Every 5 min | Filter by politician name + constituency |
| Reddit | Reddit JSON API (no auth needed) | Every 10 min | Search `r/india`, `r/[state]`, subreddits |
| Google News RSS | RSS feed (news.google.com) | Every 15 min | Query = politician name |
| The Hindu RSS | RSS | Every 30 min | National + regional editions |
| NDTV RSS | RSS | Every 30 min | Politics section |
| Times of India RSS | RSS | Every 30 min | |
| Regional news | RSS (state-specific outlets) | Every 60 min | Configured per politician's state |
| YouTube | YouTube Data API v3 | Every 60 min | Search videos + comments |
| Google Trends | `google-trends-api` npm package | Every 2 hours | Constituency + national keywords |

### 6.2 Ingestion Worker (BullMQ)

```javascript
// Conceptual flow for ingestionWorker.js
// - Scheduled jobs added by node-cron every N minutes
// - Worker picks up jobs, fetches data from API/RSS
// - Deduplicates by (platform, external_id)
// - Queues each new item for sentiment analysis
// - Stores raw mention in PostgreSQL
// - Publishes to Redis pub/sub channel for real-time Socket.io broadcast
```

### 6.3 Sentiment Worker (BullMQ)

```javascript
// Conceptual flow for sentimentWorker.js
// - Picks up mention items from sentiment queue
// - Calls OpenAI GPT-4o-mini with prompt:
//   "Classify the sentiment of this text about [politician name] as: positive, negative, or neutral.
//    Also extract up to 3 political topic tags relevant to Indian politics.
//    Return JSON: { sentiment: string, score: number (0-100), topics: string[] }"
// - Updates mention record with sentiment + topics
// - Triggers snapshot recalculation for affected time windows
// - Checks virality threshold → emits alert if viral
```

---

## 7. REST API Specification

### Base URL: `/api/v1`

#### Authentication
```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
DELETE /auth/logout
```

#### Politicians
```
GET    /politicians                        # list all for current user
POST   /politicians                        # create new profile
GET    /politicians/:slug                  # get politician details
PUT    /politicians/:slug                  # update profile
DELETE /politicians/:slug                  # remove profile
```

#### Feed & Mentions
```
GET    /politicians/:slug/mentions         # paginated mention feed
       ?platform=twitter&sentiment=negative&page=1&limit=20&from=ISO&to=ISO
GET    /politicians/:slug/mentions/viral   # top viral mentions
GET    /politicians/:slug/mentions/stream  # SSE endpoint for real-time append
```

#### Sentiment
```
GET    /politicians/:slug/sentiment        # current overall sentiment score
GET    /politicians/:slug/sentiment/history?window=7d  # time series data
GET    /politicians/:slug/sentiment/breakdown  # by platform
```

#### Constituency & Issues
```
GET    /politicians/:slug/issues           # ranked issue list
GET    /politicians/:slug/issues/emerging  # issues spiking in last 6h
GET    /politicians/:slug/topics           # trending topic tags
```

#### Social Posts (own accounts)
```
GET    /politicians/:slug/posts            # own post analytics
GET    /politicians/:slug/posts/top        # best performing posts
GET    /politicians/:slug/posts/response-bias  # sentiment of replies
```

#### National Pulse
```
GET    /pulse/national                     # India-wide trending topics
GET    /pulse/state/:stateCode             # state-level trends
GET    /pulse/party/:partySlug             # party-level sentiment
```

#### TV Mode
```
GET    /tv/:slug/config                    # TV display configuration
GET    /tv/:slug/snapshot                  # all panels data in one call (for TV)
```

---

## 8. Real-Time Architecture (Socket.io)

### Events emitted by server:

```javascript
// New mention arrives
socket.emit('mention:new', { politicianSlug, mention })

// Sentiment score updated
socket.emit('sentiment:update', { politicianSlug, score, breakdown })

// New viral alert
socket.emit('alert:viral', { politicianSlug, mention, viralityScore })

// Issue trending spike
socket.emit('issue:spike', { politicianSlug, issue, delta })

// New trending topic
socket.emit('topic:trending', { politicianSlug, topic })
```

### Client joins rooms:
```javascript
socket.emit('join:politician', politicianSlug)
socket.emit('join:tv', politicianSlug)  // TV-specific high-frequency updates
```

---

## 9. Dashboard UI Specification

### 9.1 Main Dashboard Layout (Desktop)

```
┌──────────────────────────────────────────────────────────────────┐
│ SIDEBAR: Politician switcher │ nav links │ settings              │
├──────────────────────────────────────────────────────────────────┤
│ TOPBAR: Current politician name │ last updated │ alert bell      │
├────────────────────┬─────────────────────┬───────────────────────┤
│ SENTIMENT GAUGE    │ MENTION VOLUME CHART │ VIRAL ALERT BANNER   │
│ (large dial 0-100) │ (area chart 30d)     │ (if active)          │
├────────────────────┴─────────────────────┴───────────────────────┤
│ MENTION FEED (live stream)     │ CONSTITUENCY ISSUE RADAR        │
│ Cards: platform | sentiment    │ Radar/heatmap of issue categories│
│ badge | snippet | time         │ + emerging issue alerts         │
├────────────────────────────────┴─────────────────────────────────┤
│ SOCIAL POSTS ANALYTICS         │ NATIONAL PULSE                  │
│ Bar chart: engagement/week     │ Trending topics (India)         │
│ Response bias donut            │ Suggested talking points        │
├────────────────────────────────┴─────────────────────────────────┤
│ TOPIC WORD CLOUD               │ OPPOSITION COMPARISON           │
│ (live updating tags)           │ Sentiment score vs rivals       │
└──────────────────────────────────────────────────────────────────┘
```

### 9.2 TV Display Mode Layout

**Route:** `/tv/:politicianSlug`  
**Behavior:** Auto-rotating panels every 45 seconds, no mouse/keyboard interaction needed, large text, dark theme optimized for 4K.

**Panel Rotation Sequence:**
1. **OVERVIEW PANEL** — Politician name, photo, overall sentiment score (giant dial), mention count today, virality alerts
2. **LIVE MENTIONS PANEL** — Last 8 mentions as large cards, auto-scrolling, platform badges, sentiment color coding
3. **CONSTITUENCY ISSUES PANEL** — Top 6 issues ranked, with sentiment bars, emerging issue highlight
4. **SENTIMENT TIMELINE PANEL** — Full-width line chart showing last 30 days
5. **NATIONAL PULSE PANEL** — India trending topics, suggested talking points
6. **SOCIAL STATS PANEL** — Top performing post, follower growth, response bias

Each panel fills 100vw × 100vh. Smooth CSS transitions between panels. Politician logo/name always visible in corner. Clock in corner. Last-updated timestamp on each panel.

### 9.3 Design System

**Color Palette (Dark Theme — primary):**
- Background: `#0A0E1A`
- Card bg: `#111827`
- Border: `#1F2937`
- Primary accent: `#3B82F6` (blue)
- Positive sentiment: `#10B981` (green)
- Negative sentiment: `#EF4444` (red)
- Neutral: `#6B7280` (gray)
- Viral/alert: `#F59E0B` (amber)
- Text primary: `#F9FAFB`
- Text muted: `#9CA3AF`

**Typography:**
- Display/headings: `Space Grotesk` or `Syne`
- Body/data: `DM Mono` or `IBM Plex Mono` (for numbers/stats)
- UI labels: `Inter`

**Chart types per data:**
- Sentiment over time → Area chart (Recharts) with gradient fill
- Issue categories → Radar chart (Recharts)
- Post engagement → Bar chart (Recharts)
- Response bias → Donut chart (Recharts)
- Topic cloud → D3 word cloud
- Sentiment score → Custom SVG arc gauge

---

## 10. Landing Page Specification

**Route:** `/` (public)

**Sections:**
1. **Hero** — Headline, subheadline, CTA button ("Request Demo"), animated screenshot of dashboard
2. **Problem Statement** — "Your voters are talking. Are you listening?"
3. **Features Grid** — 6 feature cards with icons (Mention Intelligence, Sentiment Engine, Constituency Radar, Viral Tracker, TV Mode, Campaign Analytics)
4. **Demo Screenshots** — Auto-carousel of dashboard views
5. **How It Works** — 3-step flow diagram (Connect Accounts → AI Processes Data → Actionable Insights)
6. **Testimonials** — Placeholder for 3 campaign manager quotes
7. **Pricing Tiers** — Starter (1 politician), Growth (5 politicians), War Room (unlimited + dedicated support)
8. **CTA Footer** — "Request early access" email form

---

## 11. Demo Profiles

### Demo Politician 1: Tejasvi Surya
- **Name:** Tejasvi Surya
- **Slug:** `tejasvi-surya`
- **Party:** BJP (Bharatiya Janata Party)
- **Constituency:** Bangalore South (Jayanagar area)
- **State:** Karnataka
- **Position:** Member of Parliament, Lok Sabha
- **Twitter:** @Tejasvi_Surya
- **Data seed file:** `demo_data.json` (see separate file)
- **Key issues to surface:** Bengaluru infrastructure, IT corridor development, Cauvery water, urban flooding, metro expansion

### Demo Politician 2: M.K. Stalin / Vijay (TVK Context)
- **Name:** Thalapathy Vijay
- **Slug:** `vijay-tvk`
- **Party:** Tamilaga Vettri Kazhagam (TVK)
- **Constituency:** Tamil Nadu (State-level, aspiring CM)
- **State:** Tamil Nadu
- **Position:** Party President, TVK
- **Key issues to surface:** Tamil identity, NEET abolition, Cauvery water, employment, film industry crossover, anti-corruption narrative
- **Data seed file:** `demo_data.json` (included in same file under `vijay_tvk` key)

---

## 12. Environment Variables (.env)

```env
# Server
PORT=3001
NODE_ENV=development

# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/janpulse

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Twitter / X API
TWITTER_BEARER_TOKEN=

# Reddit API
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
REDDIT_USER_AGENT=JanPulse/1.0

# YouTube Data API
YOUTUBE_API_KEY=

# OpenAI (for sentiment NLP)
OPENAI_API_KEY=

# Google Cloud (alternative NLP)
GOOGLE_NLP_API_KEY=

# Slack Alerts (optional)
SLACK_WEBHOOK_URL=

# Frontend
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

---

## 13. File/Folder Structure (Monorepo)

```
janpulse/
├── server/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── politicians.js
│   │   │   ├── feed.js
│   │   │   ├── analytics.js
│   │   │   ├── sentiment.js
│   │   │   ├── pulse.js
│   │   │   └── tv.js
│   │   ├── services/
│   │   │   ├── feedIngestion.js
│   │   │   ├── twitterService.js
│   │   │   ├── redditService.js
│   │   │   ├── rssService.js
│   │   │   ├── youtubeService.js
│   │   │   ├── trendsService.js
│   │   │   ├── sentimentService.js
│   │   │   └── alertService.js
│   │   ├── workers/
│   │   │   ├── ingestionWorker.js
│   │   │   └── sentimentWorker.js
│   │   ├── models/
│   │   │   ├── politician.js
│   │   │   ├── mention.js
│   │   │   ├── sentimentSnapshot.js
│   │   │   ├── socialPost.js
│   │   │   └── issue.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── rateLimit.js
│   │   │   └── errorHandler.js
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── redis.js
│   │   │   └── queues.js
│   │   ├── db/
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   │       └── demo_seed.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── TVMode.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Settings.jsx
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── MentionFeed.jsx
│   │   │   │   ├── SentimentGauge.jsx
│   │   │   │   ├── ConstituencyRadar.jsx
│   │   │   │   ├── ViralTracker.jsx
│   │   │   │   ├── SocialStats.jsx
│   │   │   │   ├── NationalPulse.jsx
│   │   │   │   ├── SentimentTimeline.jsx
│   │   │   │   ├── TopicCloud.jsx
│   │   │   │   └── OppositionComparison.jsx
│   │   │   ├── tv/
│   │   │   │   ├── TVCarousel.jsx
│   │   │   │   ├── TVOverviewPanel.jsx
│   │   │   │   ├── TVMentionsPanel.jsx
│   │   │   │   ├── TVIssuesPanel.jsx
│   │   │   │   ├── TVSentimentPanel.jsx
│   │   │   │   └── TVNationalPanel.jsx
│   │   │   └── shared/
│   │   │       ├── PoliticianSwitcher.jsx
│   │   │       ├── AlertBanner.jsx
│   │   │       ├── PlatformBadge.jsx
│   │   │       └── SentimentBadge.jsx
│   │   ├── hooks/
│   │   │   ├── useSocket.js
│   │   │   ├── usePolitician.js
│   │   │   └── useSentiment.js
│   │   ├── store/
│   │   │   ├── politicianStore.js
│   │   │   └── feedStore.js
│   │   ├── api/
│   │   │   ├── client.js
│   │   │   ├── politicians.js
│   │   │   ├── feed.js
│   │   │   └── analytics.js
│   │   ├── styles/
│   │   │   ├── globals.css
│   │   │   └── tv.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── demo_data.json
├── docker-compose.yml
├── README.md
└── package.json (root — workspaces)
```

---

## 14. docker-compose.yml (Dev Setup)

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: janpulse
      POSTGRES_USER: janpulse
      POSTGRES_PASSWORD: janpulse_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  server:
    build: ./server
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - redis
    env_file: ./server/.env
    volumes:
      - ./server:/app
    command: npm run dev

  client:
    build: ./client
    ports:
      - "5173:5173"
    env_file: ./client/.env
    volumes:
      - ./client:/app
    command: npm run dev

volumes:
  postgres_data:
```

---

## 15. Pricing Tiers

| Plan | Profiles | Refresh Rate | TV Mode | Alerts | Price |
|---|---|---|---|---|---|
| Starter | 1 | 30 min | ✓ | Email only | ₹4,999/mo |
| Growth | 5 | 10 min | ✓ | Email + Slack | ₹14,999/mo |
| War Room | Unlimited | 5 min | ✓ | All + SMS | ₹39,999/mo |

---

## 16. MVP Scope (Phase 1)

Build these first, in order:

1. **Auth system** — register, login, JWT
2. **Politician profile CRUD** — create, read, update
3. **RSS + Reddit ingestion** — no API keys needed, works immediately
4. **Basic sentiment** — OpenAI API call per mention
5. **PostgreSQL schema + migrations**
6. **REST API endpoints** — mentions, sentiment, issues
7. **Main dashboard** — MentionFeed + SentimentGauge + IssueList
8. **Demo data seeder** — load `demo_data.json` into DB
9. **TV Mode** — basic rotating panels
10. **Landing page** — static marketing page

**Phase 2:**
- Twitter/X live feed integration
- YouTube integration
- BullMQ job queues for scalable ingestion
- Viral alert system + Slack webhooks
- Opposition comparison module
- National pulse module

---

## 17. Notes for AI Copilot

- Always use UUIDs as primary keys, never integers
- Use `knex` for all database queries — no raw SQL in route handlers
- All API responses follow this envelope: `{ success: boolean, data: any, error?: string, pagination?: object }`
- Sentiment is always stored as: `positive | negative | neutral` (lowercase string) + numeric score 0–100
- Politicians are identified by `slug` in URLs, not UUID
- The `mentions` table is append-only — never update or delete mentions, only add
- TV mode must work without authentication (public read-only view via slug)
- All date/time stored in UTC in PostgreSQL, converted to IST on frontend
- Use `node-cron` for scheduled ingestion jobs, `BullMQ` for queue-based processing
- Redis stores: current sentiment score (TTL 5min), recent mentions list (TTL 1min), trending topics (TTL 10min)
- Socket.io rooms follow pattern: `politician:{slug}` and `tv:{slug}`
- The demo seed should auto-load when `NODE_ENV=development` and DB is empty
