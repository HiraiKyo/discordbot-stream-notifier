import axios from 'axios';
import { config } from '../config.js';
import type { TwitchTokenResponse, TwitchStreamsResponse, TwitchStream } from '../types/index.js';

let accessToken: string | null = null;
let tokenExpiresAt: number = 0;

// Get OAuth access token
async function getAccessToken(): Promise<string> {
  // Return cached token if still valid
  if (accessToken && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  console.log('Fetching new Twitch access token...');

  const response = await axios.post<TwitchTokenResponse>(
    'https://id.twitch.tv/oauth2/token',
    null,
    {
      params: {
        client_id: config.twitch.clientId,
        client_secret: config.twitch.clientSecret,
        grant_type: 'client_credentials',
      },
    }
  );

  accessToken = response.data.access_token;
  // Set expiry 5 minutes before actual expiry for safety
  tokenExpiresAt = Date.now() + (response.data.expires_in - 300) * 1000;

  console.log('Twitch access token obtained');
  return accessToken;
}

// Get streams for multiple usernames
export async function getStreamsByUsernames(usernames: string[]): Promise<TwitchStream[]> {
  if (usernames.length === 0) return [];

  const token = await getAccessToken();

  // Twitch API allows up to 100 user_login params
  const chunks: string[][] = [];
  for (let i = 0; i < usernames.length; i += 100) {
    chunks.push(usernames.slice(i, i + 100));
  }

  const allStreams: TwitchStream[] = [];

  for (const chunk of chunks) {
    try {
      const response = await axios.get<TwitchStreamsResponse>(
        'https://api.twitch.tv/helix/streams',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Client-Id': config.twitch.clientId,
          },
          params: {
            user_login: chunk,
            first: 100,
          },
        }
      );

      allStreams.push(...response.data.data);
    } catch (error) {
      console.error('Error fetching Twitch streams:', error);
      throw error;
    }
  }

  return allStreams;
}

// Get stream by single username
export async function getStreamByUsername(username: string): Promise<TwitchStream | null> {
  const streams = await getStreamsByUsernames([username]);
  return streams[0] || null;
}
