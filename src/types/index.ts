// Database types
export interface TwitchChannel {
  id: number;
  twitch_username: string;
  active: boolean;
  created_at: Date;
}

export interface DiscordWebhook {
  id: number;
  channel_id: string;
  webhook_url: string;
  created_at: Date;
}

export interface StreamSession {
  id: number;
  channel_id: number;
  stream_id: string;
  started_at: Date;
  notified: boolean;
  created_at: Date;
}

// Twitch API types
export interface TwitchTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

export interface TwitchStream {
  id: string;
  user_id: string;
  user_login: string;
  user_name: string;
  game_id: string;
  game_name: string;
  type: string;
  title: string;
  viewer_count: number;
  started_at: string;
  language: string;
  thumbnail_url: string;
  tag_ids: string[];
  is_mature: boolean;
}

export interface TwitchStreamsResponse {
  data: TwitchStream[];
  pagination: {
    cursor?: string;
  };
}

// Config type
export interface Config {
  discord: {
    token: string;
    clientId: string;
  };
  twitch: {
    clientId: string;
    clientSecret: string;
  };
  database: {
    url: string;
  };
  checkInterval: number;
}
