const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, DiscordAPIError } = require("discord.js");
const Member = require("../../../Schemas/member");
const Blacklist = require("../../../Schemas/blacklist");
const moment = require('moment');

module.exports = {
    name: "banimento",
    description: "Sistema de Banimento",
    type: 1,
    options: [
        {
            name: "usuario",
            description: "O usuário que receberá a punição",
            type: 6,
            required: true
        },
        {
            name: "motivo",
            description: "O motivo da punição",
            type: 3,
            required: true,
            choices: [
                {
                    name: "Conta Alternativa",
                    value: "Conta Alternativa -  Permanente"
                },
                {
                    name: "Excesso de punições",
                    value: "Usuário com excesso de punições(3+) - Permanente"
                },
            ]
        }
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000004" // value ban_members
    },
    run: async (client, interaction, config, db) => {
        const user = interaction.options.getUser("usuario");
        const reason = interaction.options.getString("motivo");
        const [motivo, tempo] = reason.split(" - ");

        const button = new ButtonBuilder()
            .setCustomId('banrevogue')
            .setLabel('Cancelar punição')
            .setStyle(ButtonStyle.Danger);
        const buttoncancel = new ButtonBuilder()
            .setCustomId('ban')
            .setLabel('Aplicar punição')
            .setStyle(ButtonStyle.Success);

        const embed = new EmbedBuilder()
            .setTitle('**__👨‍💼|Sistema de punições__**')
            .setDescription(`> Você está adicionando o(a) usuário(a) **${user}** na blacklist. Tenha certeza do que está fazendo isso será irreversível!\n> Motivo: **${motivo}** \n> Tempo de duração: **${tempo}.**`)
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Moderação' })

        const row = new ActionRowBuilder()
            .addComponents(buttoncancel, button);

        await interaction.reply({
            embeds: [embed],
            components: [row],
            ephemeral: true
        });
        const filter = (interaction) => { return interaction.customId === 'banrevogue' || interaction.customId === 'ban'; }
        const collector = interaction.channel.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async (button) => {
            if (button.customId === 'banrevogue') {
                await interaction.deleteReply();
                collector.stop();
            } else if (button.customId === 'ban') {
                try {
                    const guild = interaction.guild;
                    const member = guild.members.cache.get(user.id);
                    const staff = interaction.member;
                    const channel = interaction.client.channels.cache.get('1102434461196505139'); //1020721997258432642

                    await client.CreateAndUpdate(guild.id, user.id);
                    await client.CreateAndUpdate(guild.id, staff.id);
                    const userDocument = await Member.findOne({ guild_id: guild.id, user_id: user.id });
                    const staffDocument = await Member.findOne({ guild_id: guild.id, user_id: staff.id });

                    if (!userDocument || !staffDocument) {
                        throw new Error('Documentos do usuário ou staff não encontrados.');
                    }
                    const reason = `Punição aplicada por: ${interaction.user.tag} - ${motivo}`;
                    const punishmentEntry = {
                        staff_id: staff.id,
                        reason: motivo,
                        timestamp: moment().toDate(),
                        action: "ban"
                    };
                    const BlacklistEntry = new Blacklist({
                        guild_id: guild.id,
                        user_id: user.id,
                        staff_id: staff.id,
                        reason: motivo,
                        timestamp: moment().toDate(),
                    });
                    await member.ban({ reason: reason });
                    const embed = new EmbedBuilder()
                        .setTitle('👨‍💼 Sistema de punições')
                        .setDescription(`Membro da equipe: ${staff}\nUsuário punido: ${user}\nMotivo: **${motivo}**\nTempo: **${tempo}**`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Moderação' })

                    await channel.send({ embeds: [embed] });

                    await interaction.editReply({
                        embeds: [embed.setDescription(`> A punição foi aplicada no(a) usuário(a) **${user}** com sucesso! \n> Motivo: **${motivo}** \n> Tempo de duração: **${tempo}.**`)],
                        components: []
                    });

                    userDocument.punishments.push(punishmentEntry);
                    await BlacklistEntry.save();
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