# Discord Twitch Stream Notifier

A minimal Discord bot that monitors Twitch channels and sends notifications when streamers go live.

## Features

- Monitor multiple Twitch channels
- Automatic notifications when streams start
- Single `/live` command to check currently live streams
- Simple PostgreSQL database
- Twitch API integration with OAuth

## Prerequisites

- Node.js v18+
- PostgreSQL
- Discord bot token
- Twitch API credentials

## Quick Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Get Twitch API Credentials

1. Go to https://dev.twitch.tv/console
2. Create a new application
3. Copy the Client ID and Client Secret

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DISCORD_TOKEN=your_bot_token
DISCORD_CLIENT_ID=your_client_id
TWITCH_CLIENT_ID=your_twitch_client_id
TWITCH_CLIENT_SECRET=your_twitch_secret
DATABASE_URL=postgresql://user:pass@localhost:5432/stream_notifier
CHECK_INTERVAL=1
```

### 4. Create Database

```bash
createdb stream_notifier
```

### 5. Run the Bot

```bash
npm run dev
```

The bot will automatically:
- Initialize the database schema
- Register the `/live` command
- Start monitoring Twitch channels

## Adding Twitch Channels

Connect to your database and add channels to monitor:

```bash
psql stream_notifier
```

```sql
INSERT INTO twitch_channels (twitch_username)
VALUES ('shroud'), ('xqc'), ('pokimane');
```

## Setting Up Discord Webhooks

1. In your Discord server, go to Channel Settings → Integrations → Webhooks
2. Create a new webhook
3. Copy the webhook URL
4. Add to database:

```sql
INSERT INTO discord_webhooks (channel_id, webhook_url)
VALUES ('your_channel_id', 'https://discord.com/api/webhooks/...');
```

## Commands

- `/live` - Show currently live streams

## How It Works

1. Bot checks Twitch API every 1 minute (configurable)
2. When a channel goes live, it sends a notification to configured Discord webhooks
3. Tracks stream sessions to avoid duplicate notifications
4. `/live` command queries Twitch API in real-time for current status

## Database Schema

```sql
-- Channels to monitor
twitch_channels (id, twitch_username, active)

-- Discord webhooks for notifications
discord_webhooks (id, channel_id, webhook_url)

-- Stream sessions (prevent duplicates)
stream_sessions (id, channel_id, stream_id, started_at, notified)
```

## Project Structure

```
src/
├── commands/
│   └── live.ts              # /live command
├── database/
│   ├── schema.sql           # Database schema
│   └── index.ts             # Database queries
├── events/
│   ├── ready.ts             # Bot startup
│   └── interactionCreate.ts # Command handler
├── services/
│   ├── twitch.ts            # Twitch API client
│   └── monitor.ts           # Stream monitoring
├── types/
│   └── index.ts             # TypeScript types
├── utils/
│   └── deploy-commands.ts   # Command registration
├── config.ts                # Configuration
└── index.ts                 # Main entry point
```

## Scripts

```bash
npm run dev        # Development mode with auto-reload
npm run build      # Build for production
npm start          # Run production build
npm run typecheck  # Type checking
```

## Configuration

- `CHECK_INTERVAL` - Minutes between Twitch API checks (default: 1)
- Modify directly in `.env` file

## Management

**Add channel:**
```sql
INSERT INTO twitch_channels (twitch_username) VALUES ('username');
```

**Disable channel:**
```sql
UPDATE twitch_channels SET active = FALSE WHERE twitch_username = 'username';
```

**Remove old sessions:**
```sql
DELETE FROM stream_sessions WHERE started_at < NOW() - INTERVAL '7 days';
```

## Troubleshooting

**Bot doesn't start:**
- Check all environment variables are set in `.env`
- Verify database connection string
- Ensure PostgreSQL is running

**No notifications:**
- Verify Twitch channels are added to database
- Check webhook URLs are valid
- Look at bot logs for errors

**Commands not working:**
- Ensure bot has `applications.commands` scope
- Check bot has permissions in Discord server
- Verify slash commands are registered (check startup logs)

## Tech Stack

- Node.js + TypeScript
- discord.js v14
- PostgreSQL
- Twitch Helix API
- axios
- node-cron

## License

MIT

## What's NOT Included

This is a minimal bot. It does NOT have:
- Stream end notifications
- Reminder system
- Admin commands via Discord
- Per-channel webhook configuration
- Viewer count tracking
- Stream history/analytics

Keep it simple!
