import 'dotenv/config';
import type { Config } from './types/index.js';

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: Config = {
  discord: {
    token: getEnv('DISCORD_TOKEN'),
    clientId: getEnv('DISCORD_CLIENT_ID'),
  },
  twitch: {
    clientId: getEnv('TWITCH_CLIENT_ID'),
    clientSecret: getEnv('TWITCH_CLIENT_SECRET'),
  },
  database: {
    url: getEnv('DATABASE_URL'),
  },
  checkInterval: parseInt(process.env.CHECK_INTERVAL || '1'),
};
