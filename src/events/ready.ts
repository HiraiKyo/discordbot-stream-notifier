import cron from 'node-cron';
import type { Client } from 'discord.js';
import { initDatabase } from '../database/index.js';
import { checkStreams } from '../services/monitor.js';
import { config } from '../config.js';

export async function handleReady(client: Client): Promise<void> {
  console.log(`Logged in as ${client.user?.tag}`);

  // Initialize database
  try {
    await initDatabase();
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }

  // Start stream monitoring scheduler
  const cronExpression = `*/${config.checkInterval} * * * *`;
  console.log(`Starting stream monitor (every ${config.checkInterval} minute(s))`);

  cron.schedule(cronExpression, async () => {
    await checkStreams();
  });

  // Run initial check immediately
  console.log('Running initial stream check...');
  await checkStreams();

  console.log('Bot is ready!');
}
