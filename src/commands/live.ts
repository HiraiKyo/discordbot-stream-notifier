import { ChatInputCommandInteraction, EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { getActiveChannels, getNotifiedSessions } from '../database/index.js';
import { getStreamsByUsernames } from '../services/twitch.js';

export const data = new SlashCommandBuilder()
  .setName('live')
  .setDescription('Show currently live streams');

export async function handleLiveCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply();

  try {
    // Get all active channels
    const channels = await getActiveChannels();
    if (channels.length === 0) {
      await interaction.editReply({
        content: 'No channels are being monitored.',
      });
      return;
    }

    // Check which channels are live
    const usernames = channels.map(ch => ch.twitch_username);
    const liveStreams = await getStreamsByUsernames(usernames);

    if (liveStreams.length === 0) {
      await interaction.editReply({
        content: 'No streams are currently live.',
      });
      return;
    }

    // Create embeds for live streams
    const embeds = liveStreams.map((stream) => {
      const embed = new EmbedBuilder()
        .setTitle(`🔴 ${stream.user_name}`)
        .setURL(`https://twitch.tv/${stream.user_login}`)
        .setDescription(stream.title || 'Untitled Stream')
        .setColor(0x9146ff);

      if (stream.game_name) {
        embed.addFields({
          name: 'Game',
          value: stream.game_name,
          inline: true,
        });
      }

      embed.addFields({
        name: 'Viewers',
        value: stream.viewer_count.toLocaleString(),
        inline: true,
      });

      if (stream.thumbnail_url) {
        const thumbnailUrl = stream.thumbnail_url
          .replace('{width}', '320')
          .replace('{height}', '180');
        embed.setThumbnail(thumbnailUrl);
      }

      return embed;
    });

    await interaction.editReply({
      content: `**${liveStreams.length} stream(s) currently live:**`,
      embeds: embeds.slice(0, 10), // Discord limits to 10 embeds
    });
  } catch (error) {
    console.error('Error in /live command:', error);
    await interaction.editReply({
      content: 'An error occurred while fetching live streams.',
    });
  }
}
