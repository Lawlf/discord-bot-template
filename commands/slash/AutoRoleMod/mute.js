const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, DiscordAPIError } = require("discord.js");
const Member = require("../../../Schemas/member");
const moment = require('moment');

module.exports = {
    name: "timeout",
    description: "Sistema de Timeout",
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
            description: "O motivo da punição e o tempo de duração",
            type: 3,
            required: true,
            choices: [
                {
                    name: "Spam - Flood - Spoiler",
                    value: "Spam, Flood, Spoiler - 3 horas" // Grau 1
                },
                {
                    name: "Divulgação de servidores",
                    value: "Divulgação de servidores - 3 horas" // Grau 1
                },
                {
                    name: "Divulgação pessoal",
                    value: "Divulgação pessoal - 6 horas" // Grau 2
                },
                {
                    name: "Links maliciosos",
                    value: "Links maliciosos - 6 horas" // Grau 2
                },
                {
                    name: "Comportamento tóxico",
                    value: "Comportamento tóxico - 12 horas"  // Grau 3
                },
                {
                    name: "Assédio",
                    value: "Assédio - 12 horas"  // Grau 3
                },
                {
                    name: "NSFW",
                    value: "NSFW - 24 horas"  // Grau 4
                },
                {
                    name: "Publicação com conteúdo falso ou enganoso",
                    value: "Publicação com conteúdo falso ou enganoso - 24 horas"  // Grau 4
                },
                {
                    name: "Comportamento ilegal",
                    value: "Comportamento ilegal - 168 horas" // Grau 5
                },
                {
                    name: "Preconceito",
                    value: "Preconceito - 168 horas" // Grau 5
                }
            ]
        },
        {
            name: "motivo_secundario",
            description: "O motivo secundário da punição e o tempo de duração(Opcional)",
            type: 3,
            required: false,
            choices: [
                {
                    name: "Spam - Flood - Spoiler",
                    value: "Spam, Flood, Spoiler - 3 horas" // Grau 1
                },
                {
                    name: "Divulgação de servidores",
                    value: "Divulgação de servidores - 3 horas" // Grau 1
                },
                {
                    name: "Divulgação pessoal",
                    value: "Divulgação pessoal - 6 horas" // Grau 2
                },
                {
                    name: "Links maliciosos",
                    value: "Links maliciosos - 6 horas" // Grau 2
                },
                {
                    name: "Comportamento tóxico",
                    value: "Comportamento tóxico - 12 horas"  // Grau 3
                },
                {
                    name: "Assédio",
                    value: "Assédio - 12 horas"  // Grau 3
                },
                {
                    name: "NSFW",
                    value: "NSFW - 24 horas"  // Grau 4
                },
                {
                    name: "Publicação com conteúdo falso ou enganoso",
                    value: "Publicação com conteúdo falso ou enganoso - 24 horas"  // Grau 4
                },
                {
                    name: "Comportamento ilegal",
                    value: "Comportamento ilegal - 168 horas" // Grau 5
                },
                {
                    name: "Preconceito",
                    value: "Preconceito - 168 horas" // Grau 5
                },
            ]
        },
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000004" // value mute_members
    },
    run: async (client, interaction, config, db) => {
        function getPunishmentGrade(duration) {
            switch (duration) {
                case 3:
                    return 1;  // Grau 1
                case 6:
                    return 2;  // Grau 2
                case 12:
                    return 3;  // Grau 3
                case 24:
                    return 4;  // Grau 4
                case 168:
                    return 5;  // Grau 5
                default:
                    return 0;  // Grau desconhecido
            }
        }

        const user = interaction.options.getUser("usuario");
        const reason = interaction.options.getString("motivo");
        const secondaryReason = interaction.options.getString("motivo_secundario");

        let [motivo, tempo] = reason.split(" - ");
        let duration = parseInt(tempo);
        let motivoFinal = motivo;

        if (secondaryReason) {
            const [motivoSecundario, tempoSecundario] = secondaryReason.split(" - ");
            if (tempoSecundario) {
                duration = Math.max(duration, parseInt(tempoSecundario));
                tempo = duration.toString() + " horas";
            }
            if (motivoSecundario !== motivoFinal) {
                if (motivoFinal === motivo) {
                    motivoFinal += ", " + motivoSecundario;
                } else {
                    motivoFinal += ", " + motivoSecundario;
                }
            }
        }

        const button = new ButtonBuilder()
            .setCustomId('timeoutrevogue')
            .setLabel('Cancelar punição')
            .setStyle(ButtonStyle.Danger);
        const buttoncancel = new ButtonBuilder()
            .setCustomId('timeout')
            .setLabel('Aplicar punição')
            .setStyle(ButtonStyle.Success);

        const embed = new EmbedBuilder()
            .setTitle('**__👨‍💼|Sistema de punições__**')
            .setDescription(`> Você está aplicando uma punição no(a) usuário(a) **${user}** \n> Motivo: **${motivoFinal}** \n> Tempo de duração: **${tempo}.**`)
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
                    const Timeout = duration * 60 * 60 * 1000;
                    const reason = `Punição aplicada por: ${interaction.user.tag} - ${motivoFinal}`;

                    await client.CreateAndUpdate(guild.id, user.id);
                    await client.CreateAndUpdate(guild.id, staff.id);
                    const userDocument = await Member.findOne({ guild_id: guild.id, user_id: user.id });
                    const staffDocument = await Member.findOne({ guild_id: guild.id, user_id: staff.id });
                    const grade = getPunishmentGrade(duration) * 10 * 10;

                    const punishmentEntry = {
                        staff_name: staff.user.username,
                        staff_id: staff.id,
                        reason: motivoFinal,
                        infraction_rate: grade,
                        timestamp: moment().toDate(),
                        action: "timeout"
                    };

                    if (!userDocument || !staffDocument) {
                        throw new Error('Documentos do usuário ou staff não encontrados.');
                    }
                    if (!member) throw new Error('Ops, parece que o membro fornecido não existe ou não está no servidor.');
                    if (member.communicationDisabledUntilTimestamp && member.communicationDisabledUntilTimestamp > Date.now()) throw new Error('O Membro já está com um **Timeout** ativado, retire o anterior para aplicar um novo.');

                    await member.timeout(Timeout, reason);
                    const embed = new EmbedBuilder()
                        .setTitle('👨‍💼 Sistema de punições')
                        .setDescription(`Membro da equipe: ${staff}\nUsuário punido: ${user}\nMotivo: **${motivoFinal}**\nTempo: **${tempo}**`)
                        .setColor('#3433d8')
                        .setTimestamp()
                        .setFooter({ text: 'DiscordBot | Moderação' })

                    await channel.send({ embeds: [embed] });
                    await interaction.editReply({
                        embeds: [embed.setDescription(`> A punição foi aplicada no(a) usuário(a) **${user}** com sucesso! \n> Motivo: **${motivoFinal}** \n> Tempo de duração: **${tempo}.**`)],
                        components: []
                    });

                    userDocument.punishments.push(punishmentEntry);
                    userDocument.score -= grade;
                    userDocument.infraction_rate += grade;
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