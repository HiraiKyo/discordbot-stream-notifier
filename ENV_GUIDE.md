# Environment Variables Guide

Quick reference for getting all required credentials.

## Required Variables

```env
DISCORD_TOKEN=
DISCORD_CLIENT_ID=
TWITCH_CLIENT_ID=
TWITCH_CLIENT_SECRET=
DATABASE_URL=
CHECK_INTERVAL=1
```

---

## 1. DISCORD_TOKEN

**What:** Your Discord bot's authentication token

**How to get:**

1. Go to https://discord.com/developers/applications
2. Click "New Application" (or select existing)
3. Go to **Bot** section in left sidebar
4. Click "Add Bot" (if not already created)
5. Under "TOKEN" section, click **"Reset Token"** or **"Copy"**
6. Copy the token

⚠️ **Never share this token publicly!**

---

## 2. DISCORD_CLIENT_ID

**What:** Your Discord application's unique identifier

**How to get:**

1. Same portal: https://discord.com/developers/applications
2. Select your application
3. Go to **OAuth2** → **General** in left sidebar
4. Copy the **"CLIENT ID"** (looks like: `123456789012345678`)

Or:

- Go to **General Information**
- Copy **"APPLICATION ID"** (same as CLIENT ID)

---

## 3. TWITCH_CLIENT_ID

**What:** Your Twitch application's client identifier

**How to get:**

1. Go to https://dev.twitch.tv/console
2. Log in with your Twitch account
3. Click **"Register Your Application"** (or select existing)
4. Fill in required fields:
   - **Name:** YourBotName
   - **OAuth Redirect URLs:** `http://localhost`
   - **Category:** Application Integration
5. Click **"Create"**
6. Click **"Manage"** on your application
7. Copy the **"Client ID"** (looks like: `abcdefghijklmnopqrstuvwxyz1234`)

---

## 4. TWITCH_CLIENT_SECRET

**What:** Your Twitch application's secret key for OAuth

**How to get:**

1. Same location as Client ID (https://dev.twitch.tv/console)
2. Click **"Manage"** on your application
3. Click **"New Secret"** button
4. Copy the generated secret immediately

⚠️ **Never share this secret publicly!**
⚠️ **Save it immediately - you can't view it again!**

---

## 5. DATABASE_URL

**What:** PostgreSQL connection string

**Format:**
```
postgresql://username:password@host:port/database
```

**Examples:**

Local development:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/stream_notifier
```

With custom user:
```env
DATABASE_URL=postgresql://myuser:mypass@localhost:5432/stream_notifier
```

Remote database:
```env
DATABASE_URL=postgresql://user:pass@db.example.com:5432/stream_notifier
```

**How to set up:**

### Local PostgreSQL:

1. Install PostgreSQL:
   ```bash
   # Ubuntu/Debian
   sudo apt install postgresql

   # macOS
   brew install postgresql
   ```

2. Create database:
   ```bash
   createdb stream_notifier
   ```

3. Use default connection:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/stream_notifier
   ```

### If you set a password:

1. Connect to PostgreSQL:
   ```bash
   sudo -u postgres psql
   ```

2. Create user and database:
   ```sql
   CREATE USER myuser WITH PASSWORD 'mypassword';
   CREATE DATABASE stream_notifier OWNER myuser;
   \q
   ```

3. Use in .env:
   ```env
   DATABASE_URL=postgresql://myuser:mypassword@localhost:5432/stream_notifier
   ```

### Test connection:
```bash
psql "$DATABASE_URL"
```

---

## 6. CHECK_INTERVAL

**What:** How often to check Twitch for live streams (in minutes)

**Default:** `1`

**Options:**
- `1` - Check every minute (recommended, most responsive)
- `2` - Check every 2 minutes
- `5` - Check every 5 minutes (less API calls)

**Example:**
```env
CHECK_INTERVAL=1
```

**Note:** Lower values = faster notifications but more API calls

---

## Complete .env Example

```env
# Discord Bot
DISCORD_TOKEN=xxxx
DISCORD_CLIENT_ID=xxxx

# Twitch API
TWITCH_CLIENT_ID=xxxx
TWITCH_CLIENT_SECRET=xxxx

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/stream_notifier

# Config
CHECK_INTERVAL=1
```

---

## Quick Setup Checklist

- [ ] Create Discord bot and get token
- [ ] Copy Discord Application/Client ID
- [ ] Register Twitch application
- [ ] Get Twitch Client ID
- [ ] Generate Twitch Client Secret
- [ ] Install PostgreSQL
- [ ] Create database
- [ ] Copy `.env.example` to `.env`
- [ ] Fill in all values
- [ ] Never commit `.env` to git

---

## Troubleshooting

**"Missing required environment variable" error:**
- Check `.env` file exists in project root
- Verify all variables are filled in (no empty values)
- No spaces around `=` sign
- No quotes around values (just the raw value)

**Discord bot won't connect:**
- Verify token is correct and not expired
- Check you copied the full token
- Ensure bot is created in Discord Developer Portal

**Twitch API errors:**
- Verify both Client ID and Secret are correct
- Check application is not suspended in Twitch console
- Ensure you copied the secret immediately after generation

**Database connection failed:**
- Check PostgreSQL is running: `pg_isready`
- Test connection: `psql "$DATABASE_URL"`
- Verify username/password are correct
- Check database exists

---

## Security Notes

✅ **DO:**
- Keep `.env` file in `.gitignore`
- Never commit credentials to git
- Use different credentials for dev/production
- Regenerate tokens if accidentally exposed

❌ **DON'T:**
- Share tokens in Discord/forums
- Commit `.env` to public repositories
- Use production credentials in development
- Store credentials in code

---

## Need Help?

- Discord Developer Portal: https://discord.com/developers/applications
- Twitch Developer Console: https://dev.twitch.tv/console
- PostgreSQL Docs: https://www.postgresql.org/docs/

Done! Save all credentials securely and never share them.
