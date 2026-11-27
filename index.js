require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const keepAlive = require('./keepalive');
const assist = require('./commands/assist');
const ticket = require('./commands/ticket');
const interactionHandler = require('./handlers/interactionHandler');

keepAlive();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}!`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;
  if (message.content === '!ping') message.reply('Pong! 🏓');
  if (message.content === '!assist') assist.execute(message);
  if (message.content.startsWith('!ticket')) {
    const args = message.content.slice('!ticket'.length).trim().split(/\s+/);
    ticket.execute(message, args);
  }
});

client.on('interactionCreate', (interaction) => {
  interactionHandler.handle(interaction, client);
});

client.login(process.env.DISCORD_TOKEN);