const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, DiscordAPIError } = require("discord.js");

module.exports = {
    name: "desbanir",
    description: "Sistema de Desbanimento",
    type: 1,
    options: [
        {
            name: "usuario",
            description: "O usuário que será desbanido",
            type: 6,
            required: true
        }
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000004" // value ban_members
    },
    run: async (client, interaction, config, db) => {
        const user = interaction.options.getUser("usuario");

        const button = new ButtonBuilder()
            .setCustomId('unbanrevogue')
            .setLabel('Cancelar ação')
            .setStyle(ButtonStyle.Danger);
        const buttonconfirm = new ButtonBuilder()
            .setCustomId('unban')
            .setLabel('Aplicar desbanimento')
            .setStyle(ButtonStyle.Success);

        const embed = new EmbedBuilder()
            .setTitle('**__👨‍💼|Sistema de desbanimento__**')
            .setDescription(`> Você está prestes a remover o banimento do(a) usuário(a) **${user}**. Tenha certeza do que está fazendo!`)
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Moderação' })

        const row = new ActionRowBuilder()
            .addComponents(buttonconfirm, button);

        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true
        });
        const filter = (interaction) => { return interaction.customId === 'unbanrevogue' || interaction.customId === 'unban'; }
        const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async (button) => {
            if (button.customId === 'unbanrevogue') {
                await interaction.deleteReply();
                collector.stop();
            } else if (button.customId === 'unban') {
                try {

                    const guild = interaction.guild;
                    const staff = interaction.member;
                    const channel = interaction.client.channels.cache.get('1102434461196505139'); //1020721997258432642

                    await guild.bans.remove(user.id);
                    const embed = new EmbedBuilder()
                        .setTitle('👨‍💼 Sistema de desbanimento')
                        .setDescription(`Membro da equipe: ${staff}\nUsuário desbanido: ${user}\nMotivo: **Penalidade revogada após revisão.**`)
                        .setColor('#3433d8')
                        .setTimestamp()
                        .setFooter({ text: 'DiscordBot | Moderação' })

                    await channel.send({ embeds: [embed] });

                    await interaction.editReply({
                        embeds: [embed.setDescription(`> O desbanimento do(a) usuário(a) **${user}** foi realizado com sucesso!`)],
                        components: []
                    });
                    await Blacklist.deleteOne({ guild_id: guild.id, user_id: user.id });

                } catch (err) {
                    if (err instanceof DiscordAPIError) {
                        switch (err.code) {
                            case 10062:
                                interaction.followUp({
                                    content: '<:sleep:1162814818756071454> | Opa, parece que os dados de interação desapareceram porque você demorou muito para usá-los! Por favor, use o comando novamente... Desculpe!',
                                    ephemeral: true
                                }).catch(console.error);
                                break;
                            case 10007:
                                interaction.followUp({
                                    content: '<:duvidoso:1162815514779852901> | Opa, parece que o usuário não foi encontrado, talvez ele já tenha sido punido ou não existe.',
                                    ephemeral: true
                                }).catch(console.error);
                                break;
                            case 50006:
                                interaction.followUp({
                                    content: '<:duvidoso:1162815514779852901> | Opa, parece que eu não consegui enviar a mensagem. Pode tentar novamente? Desculpa.',
                                    ephemeral: true
                                }).catch(console.error);
                                break;
                            case 50013:
                                interaction.followUp({
                                    content: '<:duvidoso:1162815514779852901> | Opa, parece que este usuário está acima de mim na hierarquia. Desculpa.',
                                    ephemeral: true
                                }).catch(console.error);
                                break;
                            default:
                                console.error(`Unhandled DiscordAPIError: ${err}`);
                        }
                    } else {
                        interaction.followUp({
                            content: err.toString().split(': ')[1] || err.toString(),
                            ephemeral: true
                        }).catch(console.error);
                    }
                } finally {
                    collector.stop();
                }
            }
        });

        collector.on('end', async (collected, reason) => {
            if (reason === 'time') {
                await interaction.deleteReply();
            }
        });
        setTimeout(async () => {
            if (!collector.ended) {
                collector.stop();
                await interaction.deleteReply();
            }
        }, 60000);
    }
};
