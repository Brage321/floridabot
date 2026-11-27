require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const keepAlive = require('./keepalive');
const assist = require('./commands/assist');

// Start the keep-alive web server (keeps bot online on bot-hosting.net)
keepAlive();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}!`);
});

client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  if (message.content === '!ping') {
    message.reply('Pong! 🏓');
  }

  if (message.content === '!assist') {
    assist.execute(message);
  }
});

client.login(process.env.DISCORD_TOKEN);