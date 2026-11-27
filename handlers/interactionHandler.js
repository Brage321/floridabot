const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const config = require('../config');
const { setTicket, deleteTicket, getTicket } = require('../utils/ticketStore');

const ticketCounter = { count: 0 };
function nextTicketNumber() { ticketCounter.count += 1; return String(ticketCounter.count).padStart(4, '0'); }

module.exports = {
  async handle(interaction, client) {
    if (!client.ticketSelections) client.ticketSelections = new Map();

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
      const existing = getTicket(interaction.channelId);
      if (existing) return interaction.reply({ content: '❌ A ticket already exists here.', ephemeral: true });
      const selectedType = config.ticketTypes.find((t) => t.value === interaction.values[0]);
      client.ticketSelections.set(interaction.user.id, selectedType.value);
      const modal = new ModalBuilder().setCustomId('ticket_modal').setTitle(`New Ticket — ${selectedType.label}`);
      const detailsInput = new TextInputBuilder().setCustomId('ticket_details').setLabel('What do you need help with?').setStyle(TextInputStyle.Paragraph).setPlaceholder('Describe your issue in detail...').setRequired(true).setMaxLength(1000);
      modal.addComponents(new ActionRowBuilder().addComponents(detailsInput));
      return interaction.showModal(modal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'ticket_modal') {
      await interaction.deferReply({ ephemeral: true });
      const details = interaction.fields.getTextInputValue('ticket_details');
      const typeValue = client.ticketSelections.get(interaction.user.id) || 'general';
      client.ticketSelections.delete(interaction.user.id);
      const type = config.ticketTypes.find((t) => t.value === typeValue);
      const guild = interaction.guild;
      if (!guild) return interaction.editReply('❌ This must be used in a server.');
      const category = config.ticketCategoryId ? guild.channels.cache.get(config.ticketCategoryId) : null;
      const ticketNum = nextTicketNumber();
      const channelName = `ticket-${interaction.user.username}-${ticketNum}`;
      try {
        const channel = await guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: category,
          permissionOverwrites: [
            { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
            { id: config.staffRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] },
            { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages] },
          ],
        });
        const embed = new EmbedBuilder().setColor('#0099ff').setTitle(`🎫 Ticket #${ticketNum}`).setDescription(`**User:** ${interaction.user}\n**Type:** ${type.label}\n**Details:** ${details}`).setFooter({ text: 'FloridaBot Ticket System' }).setTimestamp();
        const closeBtn = new ButtonBuilder().setCustomId('ticket_close').setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒');
        await channel.send({ content: `<@${interaction.user.id}> <@&${config.staffRoleId}>`, embeds: [embed], components: [new ActionRowBuilder().addComponents(closeBtn)] });
        setTicket(channel.id, { channelId: channel.id, userId: interaction.user.id, type: type.label, details, createdAt: new Date().toISOString(), status: 'open' });
        return interaction.editReply({ content: `✅ Ticket created: ${channel}` });
      } catch (err) {
        console.error('Ticket creation error:', err);
        return interaction.editReply({ content: '❌ Failed to create ticket. Set staffRoleId and ticketCategoryId in config.json.' });
      }
    }

    if (interaction.isButton() && interaction.customId === 'ticket_close') {
      const ticket = getTicket(interaction.channelId);
      if (!ticket) return interaction.reply({ content: '❌ This is not a ticket channel.', ephemeral: true });
      const hasStaff = interaction.member.roles.cache.has(config.staffRoleId) || interaction.member.permissions.has('Administrator');
      if (!hasStaff && interaction.user.id !== ticket.userId) return interaction.reply({ content: '❌ Only staff or the ticket author can close this ticket.', ephemeral: true });
      const confirmModal = new ModalBuilder().setCustomId('ticket_close_confirm').setTitle('Close Ticket');
      const reasonInput = new TextInputBuilder().setCustomId('close_reason').setLabel('Close reason (optional)').setStyle(TextInputStyle.Short).setPlaceholder('Why are you closing this ticket?').setRequired(false).setMaxLength(200);
      confirmModal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
      return interaction.showModal(confirmModal);
    }

    if (interaction.isModalSubmit() && interaction.customId === 'ticket_close_confirm') {
      const ticket = getTicket(interaction.channelId);
      if (!ticket) return interaction.reply({ content: '❌ Ticket not found.', ephemeral: true });
      const reason = interaction.fields.getTextInputValue('close_reason') || 'No reason provided';
      if (config.logChannelId) {
        const logChannel = interaction.guild.channels.cache.get(config.logChannelId);
        if (logChannel) {
          const logEmbed = new EmbedBuilder().setColor('#ff0000').setTitle('🔒 Ticket Closed').addFields(
            { name: 'Ticket', value: `<#${ticket.channelId}>`, inline: true },
            { name: 'User', value: `<@${ticket.userId}>`, inline: true },
            { name: 'Type', value: ticket.type, inline: true },
            { name: 'Closed by', value: `<@${interaction.user.id}>`, inline: true },
            { name: 'Reason', value: reason, inline: false }
          ).setTimestamp();
          logChannel.send({ embeds: [logEmbed] }).catch(() => {});
        }
      }
      deleteTicket(interaction.channelId);
      await interaction.reply({ content: `🔒 Closing ticket... (Reason: ${reason})` });
      setTimeout(() => { interaction.channel.delete().catch(() => {}); }, 3000);
    }
  },
};