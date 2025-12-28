import { REST, Routes } from 'discord.js';
import { config } from '../config.js';
import { data as liveData } from '../commands/live.js';

const commands = [liveData.toJSON()];

export async function deployCommands(): Promise<void> {
  const rest = new REST().setToken(config.discord.token);

  try {
    console.log(`Registering ${commands.length} slash command(s)...`);

    const data = await rest.put(Routes.applicationCommands(config.discord.clientId), {
      body: commands,
    });

    console.log(`Successfully registered ${(data as any).length} slash command(s)`);
  } catch (error) {
    console.error('Error deploying commands:', error);
    throw error;
  }
}
