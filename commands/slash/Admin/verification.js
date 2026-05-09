const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require("discord.js");

module.exports = {
    name: "verificar",
    description: "Mensagem bem-vindo dos usuários",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000020000000" // value manage_webhook
    },
    run: async (client, interaction, config, db) => {
        await interaction.deferReply();
        const button = new ButtonBuilder()
            .setCustomId('verificar')
            .setLabel('Clique aqui')
            .setStyle(ButtonStyle.Success);

        const row = new ActionRowBuilder()
            .addComponents(button);

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle('**__✅|Verificação__**')
                    .setDescription('> Bem-vindo(a) ao **DiscordBot,** antes de você conversar aqui se verifica aí rapidinho!')
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Gestão' })
            ],
            components: [row],
            ephemeral: false
        })
    },
};