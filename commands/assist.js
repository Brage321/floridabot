const { EmbedBuilder } = require('discord.js');

// Replace this with your actual Bot Developer role ID
const BOT_DEVELOPER_ROLE_ID = '123456789012345678';

module.exports = {
  name: 'assist',
  description: 'Shows the assistance embed (Bot Developer only)',
  async execute(message) {
    if (!message.member.roles.cache.has(BOT_DEVELOPER_ROLE_ID)) {
      return message.reply('❌ **You need to be an Bot Developer to use this command**');
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('Assistance')
      .setDescription('Use the ticket options below to contact the support team.')
      .addFields(
        { name: 'Ticket Type', value: 'Select an option from the dropdown menu.', inline: false },
        { name: 'Average Response Time', value: '12–22 minutes', inline: true }
      )
      .setTimestamp();

    return message.reply({ embeds: [embed] });
  },
};