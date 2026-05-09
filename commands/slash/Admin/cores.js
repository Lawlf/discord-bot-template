const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
    name: "cores",
    description: "Embed das cores",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000020000000" // value manage_webhook
    },
    run: async (client, interaction, config, db) => {
        await interaction.deferReply();
        let selectMenu = new StringSelectMenuBuilder()
            .setCustomId('cores')
            .setPlaceholder('Selecione aqui sua cor!')
            .addOptions([
                {
                    label: 'Remover cor atual',
                    description: 'Sua cor volta a ser a original.',
                    value: 'remove'
                },
                {
                    label: '- Amarelo',
                    value: '1001884775386202123'
                },
                {
                    label: '- Laranja',
                    value: '1001884954432647228'
                },
                {
                    label: '- Vermelho Escuro',
                    value: '1059533954329354311'
                },
                {
                    label: '- Vermelho',
                    value: '1001884417507201034'
                },
                {
                    label: '- Rosa Claro',
                    value: '1045718948982833175'
                },
                {
                    label: '- Magenta',
                    value: '1008499442510471259'
                },
                {
                    label: '- Lilás',
                    value: '1001885043750342686'
                },
                {
                    label: '- Roxo Claro',
                    value: '1101298733020348447'
                },
                {
                    label: '- Roxo',
                    value: '1100800571314798652'
                },
                {
                    label: '- Azul Noturno',
                    value: '1101336800468934656'
                },
                {
                    label: '- Azul Escuro',
                    value: '1008499958221115492'
                },
                {
                    label: '- Azul',
                    value: '1001884673301037087'
                },
                {
                    label: '- Ciano Escuro',
                    value: '1008499840369569793'
                },
                {
                    label: '- Ciano Claro',
                    value: '1059542984418394212'
                },
                {
                    label: '- Verde Marinho',
                    value: '1008499744626184263'
                },
                {
                    label: '- Verde',
                    value: '1001884843568812172'
                },
                {
                    label: '- Branco',
                    value: '1008499095712833688'
                },
                {
                    label: '- Cinza',
                    value: '1008499304396242954'
                }
            ])

        const row = new ActionRowBuilder()
            .addComponents(selectMenu);

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle('**__🌈|Cores - Premium__**')
                    .setDescription('> Selecione sua cor desejada! \n> Você só pode selecionar **UMA** cor por vez!')
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Gestão' })
            ],
            components: [row],
            ephemeral: false
        })
    },
};