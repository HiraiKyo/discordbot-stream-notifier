import pg from 'pg';
import { config } from '../config.js';
import type { TwitchChannel, DiscordWebhook, StreamSession } from '../types/index.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: config.database.url,
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
  process.exit(-1);
});

// Initialize database schema
export async function initDatabase(): Promise<void> {
  const fs = await import('fs/promises');
  const path = await import('path');
  const { fileURLToPath } = await import('url');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf-8');

  await pool.query(schema);
  console.log('Database schema initialized');
}

// Twitch Channels
export async function getActiveChannels(): Promise<TwitchChannel[]> {
  const result = await pool.query<TwitchChannel>(
    'SELECT * FROM twitch_channels WHERE active = TRUE'
  );
  return result.rows;
}

export async function getChannelByUsername(username: string): Promise<TwitchChannel | null> {
  const result = await pool.query<TwitchChannel>(
    'SELECT * FROM twitch_channels WHERE twitch_username = $1',
    [username.toLowerCase()]
  );
  return result.rows[0] || null;
}

// Discord Webhooks
export async function getWebhooks(): Promise<DiscordWebhook[]> {
  const result = await pool.query<DiscordWebhook>('SELECT * FROM discord_webhooks');
  return result.rows;
}

// Stream Sessions
export async function getActiveSession(
  channelId: number,
  streamId: string
): Promise<StreamSession | null> {
  const result = await pool.query<StreamSession>(
    'SELECT * FROM stream_sessions WHERE channel_id = $1 AND stream_id = $2',
    [channelId, streamId]
  );
  return result.rows[0] || null;
}

export async function createSession(
  channelId: number,
  streamId: string,
  startedAt: Date
): Promise<StreamSession> {
  const result = await pool.query<StreamSession>(
    `INSERT INTO stream_sessions (channel_id, stream_id, started_at, notified)
     VALUES ($1, $2, $3, FALSE)
     ON CONFLICT (channel_id, stream_id) DO NOTHING
     RETURNING *`,
    [channelId, streamId, startedAt]
  );
  return result.rows[0]!;
}

export async function markSessionNotified(sessionId: number): Promise<void> {
  await pool.query('UPDATE stream_sessions SET notified = TRUE WHERE id = $1', [sessionId]);
}

export async function getNotifiedSessions(): Promise<(StreamSession & { twitch_username: string })[]> {
  const result = await pool.query(
    `SELECT ss.*, tc.twitch_username
     FROM stream_sessions ss
     JOIN twitch_channels tc ON ss.channel_id = tc.id
     WHERE ss.notified = TRUE
     ORDER BY ss.started_at DESC`
  );
  return result.rows;
}
