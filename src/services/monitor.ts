import axios from 'axios';
import { EmbedBuilder, WebhookClient } from 'discord.js';
import { getActiveChannels, getWebhooks, getActiveSession, createSession, markSessionNotified } from '../database/index.js';
import { getStreamsByUsernames } from './twitch.js';
import type { TwitchStream } from '../types/index.js';

export async function checkStreams(): Promise<void> {
  try {
    // Get all active Twitch channels to monitor
    const channels = await getActiveChannels();
    if (channels.length === 0) {
      console.log('No active channels to monitor');
      return;
    }

    const usernames = channels.map(ch => ch.twitch_username);
    console.log(`Checking ${usernames.length} channel(s)...`);

    // Get currently live streams
    const liveStreams = await getStreamsByUsernames(usernames);
    console.log(`Found ${liveStreams.length} live stream(s)`);

    // Process each live stream
    for (const stream of liveStreams) {
      await processLiveStream(stream, channels);
    }
  } catch (error) {
    console.error('Error checking streams:', error);
  }
}

async function processLiveStream(
  stream: TwitchStream,
  channels: Awaited<ReturnType<typeof getActiveChannels>>
): Promise<void> {
  // Find the channel in our database
  const channel = channels.find(ch => ch.twitch_username.toLowerCase() === stream.user_login.toLowerCase());
  if (!channel) return;

  // Check if we've already notified for this stream session
  const existingSession = await getActiveSession(channel.id, stream.id);

  if (!existingSession) {
    // New stream session - create and send notification
    console.log(`New stream detected: ${stream.user_name} - ${stream.title}`);

    const session = await createSession(
      channel.id,
      stream.id,
      new Date(stream.started_at)
    );

    await sendNotification(stream);
    await markSessionNotified(session.id);

    console.log(`Notification sent for ${stream.user_name}`);
  } else if (!existingSession.notified) {
    // Session exists but wasn't notified (edge case)
    await sendNotification(stream);
    await markSessionNotified(existingSession.id);

    console.log(`Notification sent for ${stream.user_name}`);
  }
}

async function sendNotification(stream: TwitchStream): Promise<void> {
  const webhooks = await getWebhooks();

  if (webhooks.length === 0) {
    console.log('No webhooks configured');
    return;
  }

  const embed = createStreamEmbed(stream);

  for (const webhook of webhooks) {
    try {
      const client = new WebhookClient({ url: webhook.webhook_url });
      await client.send({
        content: `🔴 **${stream.user_name}** is now live!`,
        embeds: [embed],
      });
      console.log(`Sent notification to webhook ${webhook.id}`);
    } catch (error) {
      console.error(`Failed to send notification to webhook ${webhook.id}:`, error);
    }
  }
}

function createStreamEmbed(stream: TwitchStream): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setTitle(stream.title || 'Untitled Stream')
    .setURL(`https://twitch.tv/${stream.user_login}`)
    .setColor(0x9146ff) // Twitch purple
    .setAuthor({
      name: stream.user_name,
      url: `https://twitch.tv/${stream.user_login}`,
    });

  if (stream.game_name) {
    embed.addFields({
      name: '🎮 Game',
      value: stream.game_name,
      inline: true,
    });
  }

  embed.addFields({
    name: '👥 Viewers',
    value: stream.viewer_count.toLocaleString(),
    inline: true,
  });

  // Twitch thumbnail URL format: {width}x{height}
  if (stream.thumbnail_url) {
    const thumbnailUrl = stream.thumbnail_url
      .replace('{width}', '1280')
      .replace('{height}', '720');
    embed.setImage(thumbnailUrl);
  }

  embed.setTimestamp(new Date(stream.started_at));
  embed.setFooter({ text: 'Started streaming' });

  return embed;
}
