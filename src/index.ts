import { Client, GatewayIntentBits } from 'discord.js';
import { config } from './config.js';
import { handleReady } from './events/ready.js';
import { handleInteractionCreate } from './events/interactionCreate.js';
import { deployCommands } from './utils/deploy-commands.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

// Event handlers
client.once('ready', () => handleReady(client));
client.on('interactionCreate', handleInteractionCreate);

// Error handlers
client.on('error', (error) => {
  console.error('Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

process.on('SIGINT', async () => {
  console.log('Shutting down...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down...');
  client.destroy();
  process.exit(0);
});

// Deploy commands and login
async function start(): Promise<void> {
  try {
    console.log('Deploying slash commands...');
    await deployCommands();

    console.log('Logging in to Discord...');
    await client.login(config.discord.token);
  } catch (error) {
    console.error('Failed to start bot:', error);
    process.exit(1);
  }
}

start();
