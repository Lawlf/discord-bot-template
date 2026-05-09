const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "cargosba",
    description: "Sistema de Cargos/Boosters/Premium",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000020000000" // value manage_webhook
    },
    run: async (client, interaction, config, db) => {
        const textocargoba = new EmbedBuilder()
            .setTitle('**__<a:1066204492833497128:1100594070025404496> | Cargos | DiscordBot__**')
            .setDescription('> Conheça nossos cargos! Adquira-os conversando no chat,\n> em eventos e com benefícios premium. Agradecemos sua participação na comunidade!')
            .setColor('#3433d8')

        const cargoba = new EmbedBuilder()
            .setTitle('**__<a:1066204492833497128:1100594070025404496> | Cargos | Níveis__**')
            .setDescription('> <@&825421830071779339> (5,000) - Anexar arquivos no geral.\n> <@&824824435709050880> (10,000) - Nenhum benefício.\n> <@&825423823284863016> (20,000) - Acesso a canais privados para o nível.\n> <@&824812094268112936> (30,000) - Nenhum benefício.\n> <@&838503120387964958> (50,000) - Anexar arquivos no mural do servidor.\n> <@&987137500701155399> (100,000) - Desconto de 10% na compra de algum Premium.\n> <@&987137755878391818> (250,000) - Nenhum benefício.\n> <@&838503675033944074> (350,000) - Nenhum benefício.\n> <@&838504639925321778> (500,000) - Desconto de 15% na compra de algum Premium.\n> <@&838504734074732575> (750,000) - Nenhum benefício.\n> <@&838504834121990194> (900,000) - Nenhum benefício.\n> <@&1060350576480759838> (1.000,000) - Nenhum benefício.\n> <@&1060350516657401856> (1.200,000) - Nenhum benefício.\n> <@&1060350495304200323> (1.500,000) - Você recebe um cargo personalizado a escolha.')
            .setColor('#3433d8')

        const textocargopremium = new EmbedBuilder()
            .setTitle('**__<a:1066204492833497128:1100594070025404496> | Cargos | Premium__**')
            .setDescription('> Conheça os cargos premium da nossa comunidade, com benefícios exclusivos para membros engajados e interessados.\n> Para adquirir, entre em contato com <@710675556726865983> para garantir uma transação segura e correta.\n> Agradecemos a sua participação!')
            .setColor('#3433d8')

        const cargopremium = new EmbedBuilder()
            .setDescription('> <@&1081293146593448048>  - **R$ 5,00**  | __Cores, canais privados, 1.5x de XP e anexar arquivos.__\n> <@&1081293679660118036>  - **R$ 10,00** | __Cores, canais privados, 3x de XP e 7 levels loritta.__\n> <@&1081293877018902588>    - **R$ 15,00** | __Cores, canais privados, 6x de XP, 14 levels loritta e cargos especiais.__\n> <@&1089251752538296441> - **R$ 30,00** | __Cores, canais privados, 9x de XP, 20 levels loritta, cargos especiais e desconto de 20% na compra de algum Premium.__\n\n⚠️ O desconto se limita a somente R$ 15,00.')
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Gestão' })


        await interaction.channel.send({
            embeds: [textocargoba, cargoba, textocargopremium, cargopremium],
            ephemeral: false
        })
    },
};
