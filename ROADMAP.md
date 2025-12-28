# Discord Stream Notifications Bot - Minimal Roadmap

## Overview
Monitor Twitch streamers and send Discord notifications when they go live. That's it.

## Core Functionality

**One Job:** Notify Discord when Twitch streamers start streaming.

### How It Works
1. Check Twitch API every 1 minute for configured channels
2. If channel just went live → send Discord notification
3. Track notified streams to avoid spam

## Features

### Monitoring
- Poll Twitch Helix API (`/streams` endpoint)
- Check status of configured Twitch usernames
- Detect live status changes

### Notifications
- Send embed to Discord webhook when stream starts
- Include: streamer name, stream title, game, thumbnail, link
- One notification per stream session

### Command
- `/live` - List currently live streams

## Tech Stack

```
Runtime:    Node.js 18+
Language:   TypeScript
Discord:    discord.js v14
Database:   PostgreSQL
HTTP:       axios
Scheduler:  node-cron
```

## Database (3 Tables)

```sql
-- Twitch channels to monitor
CREATE TABLE twitch_channels (
  id SERIAL PRIMARY KEY,
  twitch_username VARCHAR(100) UNIQUE NOT NULL,
  active BOOLEAN DEFAULT TRUE
);

-- Discord webhooks for notifications
CREATE TABLE discord_webhooks (
  id SERIAL PRIMARY KEY,
  channel_id VARCHAR(20) UNIQUE NOT NULL,
  webhook_url TEXT NOT NULL
);

-- Track stream sessions (prevent duplicate notifications)
CREATE TABLE stream_sessions (
  id SERIAL PRIMARY KEY,
  channel_id INTEGER REFERENCES twitch_channels(id),
  stream_id VARCHAR(50),
  started_at TIMESTAMP NOT NULL,
  notified BOOLEAN DEFAULT FALSE,
  UNIQUE(channel_id, stream_id)
);
```

## File Structure

```
src/
├── config.ts                    # Environment variables
├── types/index.ts               # TypeScript types
├── database/
│   ├── schema.sql              # Database schema
│   └── index.ts                # Database queries
├── services/
│   ├── twitch.ts               # Twitch API client + OAuth
│   └── monitor.ts              # Stream monitoring logic
├── commands/
│   └── live.ts                 # /live command
├── events/
│   ├── ready.ts                # Bot ready handler
│   └── interactionCreate.ts   # Command handler
└── index.ts                    # Main entry point
```

## Environment Variables

```bash
# Discord
DISCORD_TOKEN=              # Bot token
DISCORD_CLIENT_ID=          # Application ID

# Twitch
TWITCH_CLIENT_ID=           # Twitch app client ID
TWITCH_CLIENT_SECRET=       # Twitch app secret

# Database
DATABASE_URL=               # PostgreSQL connection string

# Config
CHECK_INTERVAL=1            # Minutes between checks
```

## Twitch API

### Authentication
```
POST https://id.twitch.tv/oauth2/token
  ?client_id={CLIENT_ID}
  &client_secret={CLIENT_SECRET}
  &grant_type=client_credentials

Response: { access_token, expires_in }
```

### Get Streams
```
GET https://api.twitch.tv/helix/streams?user_login={username}
Headers:
  Authorization: Bearer {access_token}
  Client-Id: {CLIENT_ID}

Response: { data: [{ id, user_name, title, game_name, thumbnail_url, ... }] }
```

## Implementation Steps

### 1. Setup (Already Done)
- [x] Initialize Node.js + TypeScript project
- [ ] Add axios dependency
- [ ] Update database schema
- [ ] Add Twitch env variables

### 2. Twitch Service
```typescript
// services/twitch.ts
- getAccessToken()         // OAuth token
- refreshTokenIfExpired()  // Auto-refresh
- getStreamsByUsernames()  // Check if live
```

### 3. Monitor Service
```typescript
// services/monitor.ts
- checkStreams()           // Main monitoring loop
  1. Get all active channels from DB
  2. Batch check Twitch API
  3. For each live stream:
     - Check if already notified
     - If new → send notification + mark notified
```

### 4. Notification
```typescript
// services/monitor.ts
- sendNotification(stream)
  - Create Discord embed
  - POST to webhook
  - Mark session as notified
```

### 5. Commands
```typescript
// commands/live.ts
- /live
  - Query DB for notified=true sessions
  - Format as embed
  - Reply to user
```

### 6. Scheduler
```typescript
// index.ts
cron.schedule('* * * * *', () => checkStreams())
// Runs every 1 minute
```

## What's Excluded

- ❌ No reminder system
- ❌ No emoji reactions
- ❌ No admin DM commands
- ❌ No stream end notifications
- ❌ No viewer count updates
- ❌ No per-channel webhooks (one webhook for all)
- ❌ No add/remove channel commands (use database)

## Setup Instructions

### 1. Get Twitch API Credentials
1. Go to https://dev.twitch.tv/console
2. Create application
3. Copy Client ID and Client Secret

### 2. Configure Environment
```bash
cp .env.example .env
# Fill in all values
```

### 3. Setup Database
```bash
createdb stream_notifier
npm run dev  # Auto-creates tables
```

### 4. Add Twitch Channels
```sql
INSERT INTO twitch_channels (twitch_username)
VALUES ('ninja'), ('shroud'), ('xqc');
```

### 5. Add Discord Webhook
```sql
INSERT INTO discord_webhooks (channel_id, webhook_url)
VALUES ('your_channel_id', 'your_webhook_url');
```

### 6. Run
```bash
npm run dev
```

## Maintenance

**Add channel:**
```sql
INSERT INTO twitch_channels (twitch_username) VALUES ('username');
```

**Remove channel:**
```sql
UPDATE twitch_channels SET active = FALSE WHERE twitch_username = 'username';
```

**Clear old sessions:**
```sql
DELETE FROM stream_sessions WHERE started_at < NOW() - INTERVAL '7 days';
```

## Dependencies

```json
{
  "dependencies": {
    "discord.js": "^14.x",
    "pg": "^8.x",
    "axios": "^1.x",
    "node-cron": "^3.x",
    "dotenv": "^16.x",
    "date-fns": "^3.x"
  },
  "devDependencies": {
    "typescript": "^5.x",
    "@types/node": "^20.x",
    "@types/pg": "^8.x",
    "tsx": "^4.x"
  }
}
```

## That's It

Keep it simple. Monitor Twitch. Send notifications. Done.
