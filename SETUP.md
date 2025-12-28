# Quick Setup Guide

Minimal setup for the Twitch stream notifier bot.

## Prerequisites

- [x] Node.js v18+
- [x] PostgreSQL
- [x] Discord account
- [x] Twitch account

## Step 1: Clone and Install

```bash
git clone <your-repo-url>
cd discordbot-stream-notifier
npm install
```

## Step 2: Create Discord Bot

1. Go to https://discord.com/developers/applications
2. Click "New Application"
3. Name it and create
4. Go to "Bot" section:
   - Click "Add Bot"
   - Copy the bot token
   - No special intents needed
5. Go to "OAuth2" → "General":
   - Copy the Application ID
6. Go to "OAuth2" → "URL Generator":
   - Scopes: `bot`, `applications.commands`
   - Permissions: `Send Messages`, `Embed Links`
   - Copy URL and invite bot to your server

## Step 3: Get Twitch API Credentials

1. Go to https://dev.twitch.tv/console
2. Click "Register Your Application"
3. Fill in:
   - Name: Your bot name
   - OAuth Redirect URLs: http://localhost
   - Category: Application Integration
4. Click "Create"
5. Click "Manage" on your application
6. Copy Client ID
7. Click "New Secret" and copy the Client Secret

## Step 4: Setup PostgreSQL

Create database:

```bash
createdb stream_notifier
```

Or via psql:

```bash
psql postgres
CREATE DATABASE stream_notifier;
\q
```

## Step 5: Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
# From Discord Developer Portal
DISCORD_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_application_id_here

# From Twitch Developer Console
TWITCH_CLIENT_ID=your_twitch_client_id_here
TWITCH_CLIENT_SECRET=your_twitch_client_secret_here

# Database connection
DATABASE_URL=postgresql://username:password@localhost:5432/stream_notifier

# How often to check (minutes)
CHECK_INTERVAL=1
```

## Step 6: Add Twitch Channels

Connect to database:

```bash
psql stream_notifier
```

Add channels to monitor:

```sql
INSERT INTO twitch_channels (twitch_username) VALUES
  ('shroud'),
  ('xqc'),
  ('pokimane');

-- Verify
SELECT * FROM twitch_channels;
\q
```

## Step 7: Setup Discord Webhook

In Discord:

1. Go to your server
2. Right-click the channel where you want notifications
3. Edit Channel → Integrations → Webhooks
4. Create Webhook
5. Copy Webhook URL

Add to database:

```bash
psql stream_notifier
```

```sql
-- Get your channel ID by right-clicking channel in Discord (Enable Developer Mode first)
INSERT INTO discord_webhooks (channel_id, webhook_url) VALUES
  ('your_channel_id', 'https://discord.com/api/webhooks/.../...');

-- Verify
SELECT * FROM discord_webhooks;
\q
```

## Step 8: Run the Bot

Development mode:

```bash
npm run dev
```

You should see:

```
Deploying slash commands...
Successfully registered 1 slash command(s)
Logging in to Discord...
Logged in as YourBot#1234
Connected to PostgreSQL database
Database schema initialized
Starting stream monitor (every 1 minute(s))
Running initial stream check...
Checking 3 channel(s)...
Bot is ready!
```

## Step 9: Test

In Discord:

1. Type `/live` - Should work and show no streams or current live streams
2. Wait for a monitored channel to go live
3. You'll receive a notification in the webhook channel

## Production Deployment

Build and run:

```bash
npm run build
npm start
```

Or use PM2:

```bash
npm install -g pm2
npm run build
pm2 start npm --name "twitch-notifier" -- start
pm2 save
pm2 startup
```

## Troubleshooting

**Bot won't start:**

```bash
# Check environment variables
cat .env

# Test database connection
psql $DATABASE_URL

# Check Node version
node --version  # Should be 18+
```

**No slash commands:**

- Wait a few minutes (Discord can take time to register)
- Kick and re-invite the bot with correct OAuth URL
- Check bot has `applications.commands` scope

**No notifications:**

```bash
# Check channels exist
psql stream_notifier -c "SELECT * FROM twitch_channels;"

# Check webhooks exist
psql stream_notifier -c "SELECT * FROM discord_webhooks;"

# Check bot logs for errors
npm run dev
```

**Twitch API errors:**

- Verify Twitch credentials in `.env`
- Check Twitch Dev Console for application status
- Ensure application is not suspended

## Management Commands

```bash
# Add more channels
psql stream_notifier -c "INSERT INTO twitch_channels (twitch_username) VALUES ('ninja');"

# Disable a channel
psql stream_notifier -c "UPDATE twitch_channels SET active = FALSE WHERE twitch_username = 'ninja';"

# View all sessions
psql stream_notifier -c "SELECT * FROM stream_sessions ORDER BY started_at DESC LIMIT 10;"

# Clean old sessions (older than 7 days)
psql stream_notifier -c "DELETE FROM stream_sessions WHERE started_at < NOW() - INTERVAL '7 days';"
```

## That's It!

Your bot is now running and will:
- Check Twitch every minute
- Send notifications when streams go live
- Avoid duplicate notifications
- Respond to `/live` command

Keep it simple!
