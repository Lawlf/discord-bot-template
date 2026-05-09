const {EmbedBuilder} = require("discord.js");

module.exports = {
    name: "comandos",
    description: "Wiki dos comandos",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000002" // value kick_members
    },
    run: async (client, interaction, config, db) => {

        // Textos
        const wiki = new EmbedBuilder()
            .setTitle('**__🚨┃WikiComandos__**')
            .setDescription('📬 Olá Staff! Aqui você encontrará os comandos do nosso BOT e como funciona.')
            .setColor('#3433d8')

        const wikicomandos = new EmbedBuilder()
            .setDescription('**⏰➙ /banimento [Usuário] [Motivo]**\n\n❱ Banimento permanente, usado somente em no último dos últimos casos.\n\n⏰➙ **/timeout [Usuário] [Motivo] [Motivo Secundário]**\n\n❱ Usado para aplicar punições de mute. O tempo de mute é pré-setado já no motivo, então apenas selecione o motivo da punição que o tempo será debitado ao usuário(a) punido.\n\n⏰➙ **/untimeout [Usuário] [Motivo]**\n\n❱ Usado para despunir o usuário atuado por alguma punição. Entre em contato com algum superior antes de usa-lo. \n\n⏰➙ **/wiki**\n\n❱ Usado para sanar suas dúvidas sobre alguma aplicação de punição. Na wiki você encontrará todas as regras descritas e exemplos se necessário.\n\n⏰➙ **/comandos**\n\n❱ Usado para verificar todos os comandos disponíveis para staff e como funcionam.')
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Moderação' })
        await interaction.reply({
            embeds: [wiki, wikicomandos],
            ephemeral: true
        })
    },
};