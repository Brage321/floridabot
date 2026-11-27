const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../config');

module.exports = {
  name: 'ticket',
  description: 'Ticket system management',
  async execute(message, args) {
    if (!args[0]) return message.reply('Usage: `!ticket setup`');
    if (args[0] === 'setup') {
      if (!message.member.permissions.has('Administrator')) {
        return message.reply('❌ Administrator required.');
      }
      const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('Support Tickets')
        .setDescription('Select a ticket type from the dropdown below.\nStaff will assist you soon.')
        .setFooter({ text: 'FloridaBot Ticket System' })
        .setTimestamp();
      const options = config.ticketTypes.map((t) => ({ label: t.label, value: t.value, description: t.description }));
      const select = new StringSelectMenuBuilder().setCustomId('ticket_select').setPlaceholder('Select a ticket type...').addOptions(options);
      await message.channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(select)] });
      return message.reply('✅ Ticket panel created!');
    }
    message.reply('Unknown command. Use `!ticket setup`');
  },
};