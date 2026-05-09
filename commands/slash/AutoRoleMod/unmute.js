const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, DiscordAPIError } = require("discord.js");
const Member = require("../../../Schemas/member");

module.exports = {
    name: "untimeout",
    description: "Sistema de Timeout",
    type: 1,
    options: [
        {
            name: "usuario",
            description: "O usuário que irá ser retirado a punição",
            type: 6,
            required: true
        },
        {
            name: "motivo",
            description: "O motivo que fez você querer retirar a punição",
            type: 3,
            required: false
        }
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000004" // value mute_members
    },
    run: async (client, interaction, config, db) => {
        const user = interaction.options.getUser("usuario");
        const motivo = interaction.options.getString("motivo") || `Sem motivo.`;

        const button = new ButtonBuilder()
            .setCustomId('timeoutrevogue')
            .setLabel('Cancelar')
            .setStyle(ButtonStyle.Danger);
        const buttoncancel = new ButtonBuilder()
            .setCustomId('timeout')
            .setLabel('Retirar punição temporária')
            .setStyle(ButtonStyle.Success);

        const embed = new EmbedBuilder()
            .setTitle('**__👨‍💼|Sistema de punições__**')
            .setDescription(`> Você está retirando uma punição no(a) usuário(a) **${user}**`)
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Moderação' })

        const row = new ActionRowBuilder()
            .addComponents(buttoncancel, button);

        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true
        });
        const filter = (interaction) => { return interaction.customId === 'timeoutrevogue' || interaction.customId === 'timeout'; }
        const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async (button) => {
            if (button.customId === 'timeoutrevogue') {
                await interaction.deleteReply();
                collector.stop();
            } else if (button.customId === 'timeout') {
                try {

                    const guild = interaction.guild;
                    const member = guild.members.cache.get(user.id);
                    const staff = interaction.member;
                    const channel = interaction.client.channels.cache.get('1102434461196505139'); //1020721997258432642
                    const reason = `Punição retirada por: ${interaction.user.tag} - ${motivo}`;

                    const userDocument = await Member.findOne({ guild_id: guild.id, user_id: user.id });
                    if (!userDocument) throw new Error('Documento do usuário não encontrado.');
                    if (member.communicationDisabledUntilTimestamp < Date.now()) throw new Error('O membro mencionado não esta com nenhum **Timeout** ativo.');
                    await member.timeout(1, reason);
                    const embed = new EmbedBuilder()
                        .setTitle('👨‍💼 Sistema de punições')
                        .setDescription(`Membro da equipe: ${staff}\nPunição revogada para o usuário: ${user}\nMotivo: **${motivo}**`)
                        .setColor('#3433d8')
                        .setTimestamp()
                        .setFooter({ text: 'DiscordBot | Moderação' })

                    await channel.send({ embeds: [embed] });

                    await interaction.editReply({
                        embeds: [embed.setDescription(`> A punição foi revogada no(a) usuário(a) **${user}** com sucesso!`)],
                        components: []
                    });

                    if (userDocument.punishments.length > 0) {
                        const lastPunishment = userDocument.punishments[userDocument.punishments.length - 1];
                        userDocument.score += lastPunishment.infraction_rate;
                        userDocument.infraction_rate -= lastPunishment.infraction_rate;
                        userDocument.punishments.pop();
                    }
                    await userDocument.save();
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