/**
 * keepalive.js
 * Small HTTP server that keeps your Discord bot online on bot-hosting.net.
 * bot-hosting.net pings your bot's URL to prevent it from sleeping;
 * this server responds with 200 OK so the host knows the bot is alive.
 */

const express = require('express');

function keepAlive() {
  const app = express();

  // Health check endpoint - bot-hosting.net will ping this
  app.get('/', (req, res) => {
    res.send('Bot is online!');
  });

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'online', uptime: process.uptime() });
  });

  // The port bot-hosting.net expects (process.env.PORT is provided by the host)
  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Keep-alive server running on port ${PORT}`);
  });
}

module.exports = keepAlive;