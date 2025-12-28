-- Twitch channels to monitor
CREATE TABLE IF NOT EXISTS twitch_channels (
    id SERIAL PRIMARY KEY,
    twitch_username VARCHAR(100) UNIQUE NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Discord webhooks for notifications
CREATE TABLE IF NOT EXISTS discord_webhooks (
    id SERIAL PRIMARY KEY,
    channel_id VARCHAR(20) UNIQUE NOT NULL,
    webhook_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Track stream sessions (prevent duplicate notifications)
CREATE TABLE IF NOT EXISTS stream_sessions (
    id SERIAL PRIMARY KEY,
    channel_id INTEGER NOT NULL REFERENCES twitch_channels(id) ON DELETE CASCADE,
    stream_id VARCHAR(50) NOT NULL,
    started_at TIMESTAMP NOT NULL,
    notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(channel_id, stream_id)
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_twitch_channels_active ON twitch_channels(active);
CREATE INDEX IF NOT EXISTS idx_stream_sessions_notified ON stream_sessions(notified);
CREATE INDEX IF NOT EXISTS idx_stream_sessions_channel_id ON stream_sessions(channel_id);
