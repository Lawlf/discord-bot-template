const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require("discord.js");

module.exports = {
    name: "cargos",
    description: "Embed dos cargos",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000020000000" // value manage_webhook
    },
    run: async (client, interaction, config, db) => {
        await interaction.deferReply();
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('cargos')
            .setPlaceholder('Selecione aqui seu cargo!')
            .addOptions([
                {
                    label: 'Not. Mudae',
                    description: 'Você recebe acesso ao canal da Mudae e fica por dentro de tudo!',
                    value: '1091776687974404177'
                },
                {
                    label: 'Not. Anime',
                    description: 'Você sempre será notificado sobre noticias do mundo Anime!',
                    value: '825022927610052619'
                },
                {
                    label: 'Not. Games',
                    description: 'Você sempre será notificado sobre noticias do mundo dos Games!',
                    value: '1081247145593679943'
                },
                {
                    label: 'Not. Promoções',
                    description: 'Você sempre será notificado sobre Jogos que estiverem em promoção!',
                    value: '1091403305214812340'
                }
            ])

        const row = new ActionRowBuilder()
            .addComponents(selectMenu);

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle('**<a:1066204492833497128:1100594070025404496> | __Cargos Especiais | DiscordBot__**')
                    .setDescription('> Está interessado em ver __Notícias__? Isso mesmo, temos canais dedicados a somente notícias aqui no DiscordBot! \n\n> Você gosta de jogar a __Mudae__? Tenho certeza que sim, então selecione o cargo abaixo e já desbloqueie a categoria! \n\n> Quer ficar por dentro de todas as novidades do mundo dos __Games__? Então escolha essa opção sensacional e receba notícias quentinhas sobre os lançamentos mais esperados do ano! \n\n> Se você adora ficar por dentro das __Promoções__ mais incríveis e dos lançamentos mais esperados do mundo dos games, então essa opção é para você!')
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Gestão' })
            ],
            components: [row],
            ephemeral: false
        })
    },
};
