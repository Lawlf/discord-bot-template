const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "regras",
    description: "Sistema de Regras",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000020000000" // value manage_webhook
    },
    run: async (client, interaction, config, db) => {
        await interaction.deferReply();
        const regras = new EmbedBuilder()
            .setTitle('<:dicionario2:1164375115283300372> | **__Wiki Regras__**\n')
            .setDescription('╔════════ ✿ <:DiscordBot:1100883253377896609> ✿ ════════╗\n\n> <:setadireita:1162159449729933353> __Siga todos os TOS do **[Discord](https://dis.gd/guidelines)**;__\n> \n> <:setadireita:1162159449729933353> __Staff têm a palavra **final** para finalizar qualquer discussão;__\n> \n> <:setadireita:1162159449729933353> __Seja respeitoso com **todos(a)**.__\n\n╠══════════════════════')
            .setColor('#3433d8')

        const regras1 = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570>  **__Punições Grau 1:__**\n\n<:avancar:1162159447301443686> Mantenha argumentos e problemas pessoais em DMs evite brigas desnecessárias;\n\n<:avancar:1162159447301443686> Nenhuma publicidade no servidor diretamente, seja recomendação ou assunto;\n\n<:avancar:1162159447301443686> Spam de microfone, áudio, soundboard;\n\n<:avancar:1162159447301443686> Spam/Flood/Copy em chats de texto.')
            .setColor('#3433d8')

        const regras2 = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570> **__Punições Grau 2:__**\n\n<:avancar:1162159447301443686> Não tente fazer com que outras pessoas sejam punidas/banidas (isca);\n\n<:avancar:1162159447301443686> Sem ping excessivo; ping em massa, ping de spam;\n\n<:avancar:1162159447301443686> Não envie spam para nenhum bot.')
            .setColor('#3433d8')

        const regras3 = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570> **__Punições Grau 3:__**\n\n<:avancar:1162159447301443686> Publicação com conteúdo falso ou enganoso;\n\n<:avancar:1162159447301443686> Sem links suspeitos ou maliciosos;\n\n<:avancar:1162159447301443686> Sem ameaças DDoS/Raid.')
            .setColor('#3433d8')

        const regras4 = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570> **__Punições Grau 4:__**\n\n<:avancar:1162159447301443686> Não poste Fotos/Dms/Informações/Gravações de pessoas sem sua permissão; **(entre membros)**\n╚ Se você optar por gravar áudio/visuais em nossos chats de voz, tanto privados quanto públicos, deverá pedir permissão a todos os participantes da chamada. A única exceção é o registro de evidências referentes a denúncias;\n\n<:avancar:1162159447301443686> Não envie nos chats ou transmita conteúdos Gore/Nsfw/Pornográfico;\n\n<:avancar:1162159447301443686> Comportamento tóxico/Assédio.')
            .setColor('#3433d8')

        const regras5 = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570> **__Punições Grau 5:__**\n\n<:avancar:1162159447301443686> Não envie nos chats ou transmita conteúdos Gore/Nsfw/Pornográfico;\n\n<:avancar:1162159447301443686> Comportamento ilegal;\n\n<:avancar:1162159447301443686> Excesso de punição.')
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Gestão' })

        const regrasperfil = new EmbedBuilder()
            .setDescription('<:lendoumlivro:1162155910198722570> **__Regras de Perfil:__**\n\n<:avancar:1162159447301443686> Sem nomes, banners ou fotos de perfil inapropriados;\n\n<:avancar:1162159447301443686> Não inclua discurso de ódio no seu status;\n\n<:avancar:1162159447301443686> Sem contas alternativas (banimento);\n\n╠══════════════════════\n\n<:perigo:1164365194361847900> Se alguma punição estiver incorreta ou não for realmente uma quebra de regra, por favor contate o moderador responsável.\n\n<:perigo:1164365194361847900> Observação: As punições podem variar de advertência verbal, expulsão temporária ou permanente, dependendo da gravidade da infração. As regras podem ser atualizadas ou modificadas pela equipe da staff a qualquer momento.')
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Gestão' })

        await interaction.followUp({
            embeds: [regras, regras1, regras2, regras3, regras4, regras5, regrasperfil],
            ephemeral: false
        })
    },
};