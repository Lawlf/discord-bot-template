const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ApplicationCommandOptionType } = require("discord.js");
const Clan = require("../../../Schemas/clan");
const Member = require("../../../Schemas/member");
const humanizeDuration = require("humanize-duration");
const configs = require("../../../config/default");

const pendings = {};
module.exports = {
    name: "clan",
    description: "Sistema de Clans",
    type: 1,
    options: [
        {
            name: "criar",
            description: "Crie seu clan",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "nome",
                    description: "O nome do clan",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                }
            ],
        },
        {
            name: "excluir",
            description: "Abandonar o seu clan.",
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: "depositar",
            description: "Depositar BetterMoney no clan.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "quantia",
                    description: "A quantia que você irá depositar.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                }
            ]
        },
        {
            name: "sacar",
            description: "Sacar BetterMoney do clan.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "quantia",
                    description: "A quantia que você irá Sacar.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                }
            ]
        },
        {
            name: "info",
            description: "Informações sobre clan",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "tag",
                    description: "Informe a TAG do clan que você quer saber informações sobre.",
                    type: ApplicationCommandOptionType.String,
                    required: false,
                }
            ],
        },
        {
            name: "convidar",
            description: "Convide um usuário para o clan",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "O usuário que você quer convidar",
                    type: ApplicationCommandOptionType.User, /// 6 = User
                    required: true,
                }
            ],
        },
        {
            name: "expulsar",
            description: "Retirar usuário do seu clan.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "Usuário que você irá expulsar.",
                    type: ApplicationCommandOptionType.User, /// 6 = User
                    required: true,
                }
            ],
        },
        {
            name: "sair",
            description: "sair do seu clan.",
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: "lista",
            description: "Exibir membros do clan.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "tipo",
                    description: "Selecione o cargo que deseja.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                    choices: [
                        {
                            name: "Líder",
                            value: "leader"
                        },
                        {
                            name: "Capitão",
                            value: "captain"
                        },
                        {
                            name: "Membro",
                            value: "member"
                        },
                        {
                            name: "Todos",
                            value: "listall"
                        }
                    ]
                }
            ],
        },
        {
            name: "transferir",
            description: "Transfira a propriedade do seu clan.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "O usuário para o qual transferir a propriedade.",
                    type: ApplicationCommandOptionType.User, /// 6 = User
                    required: true,
                }
            ],
        },
        {
            name: "aliança",
            description: "Adicionar/Remover um clan à sua aliança.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "tipo",
                    description: "Adicione ou remova um clan à sua aliança.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                    choices: [
                        {
                            name: "Adicionar",
                            value: "add"
                        },
                        {
                            name: "Remover",
                            value: "remove"
                        }
                    ]
                },
                {
                    name: "tag",
                    description: "O clan de tags que você deseja adicionar/remover da sua aliança.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                }
            ],
        },
        {
            name: "promover",
            description: "Upe um membro do clan para o nível de Capitão.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "O usuário que irá ser promovido.",
                    type: ApplicationCommandOptionType.User, /// 6 = User
                    required: true,
                }
            ]
        },
        {
            name: "rebaixar",
            description: "Rebaixe um membro do clan para o nível de Membro.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "O usuário que irá ser rebaixado.",
                    type: ApplicationCommandOptionType.User, /// 6 = User
                    required: true,
                }
            ]
        },
        // Rests future.txt
        {
            name: "config",
            description: "Altere as configurações do seu clan.",
            type: ApplicationCommandOptionType.SubcommandGroup,
            options: [
                {
                    name: "icon",
                    description: "Configuração para o ícone do clan.",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {
                            name: "imagem",
                            description: "A imagem que você deseja definir como ícone do clan.",
                            type: ApplicationCommandOptionType.String, /// 3 = String
                            required: true,
                        }
                    ],
                },
            ],
        },
        {
            name: "leaderboard",
            description: "Veja a tabela de classificação do clan.",
            type: ApplicationCommandOptionType.SubcommandGroup,
            options: [
                {
                    name: "level",
                    description: "Veja os clãs de level alto.",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {
                            name: "página",
                            description: "A página sobre a qual você deseja obter informações.",
                            type: ApplicationCommandOptionType.Integer, /// 4 = Integer
                            required: false
                        }
                    ],
                },
                {
                    name: "tempo",
                    description: "Veja aqui a lista de clans pelo tempo de criação",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {

                            name: "página",
                            description: "A página sobre a qual você deseja obter informações.",
                            type: ApplicationCommandOptionType.Integer, /// 4 = Integer
                            required: false
                        }
                    ]
                },
                {
                    name: "membro",
                    description: "Veja os principais clãs de contagem de membros na guilda.",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {
                            name: "página",
                            description: "A página sobre a qual você deseja obter informações.",
                            type: ApplicationCommandOptionType.Integer, /// 4 = Integer
                            required: false
                        }
                    ],
                },
                {
                    name: "bettermoney",
                    description: "Veja os principais clãs de bettermoney na guilda.",
                    type: ApplicationCommandOptionType.Subcommand,
                    options: [
                        {
                            name: "página",
                            description: "A página sobre a qual você deseja obter informações.",
                            type: ApplicationCommandOptionType.Integer, /// 4 = Integer
                            required: false
                        }
                    ],
                }
            ],
        }
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000008000000",
    },
    run: async (client, interaction, config) => {
        console.log("[DATABASE] Consultando documentos do MongoDB...");
        function escapeRegExp(string) {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }
        try {
            await interaction.deferReply({ ephemeral: false });

            if (interaction.options.getSubcommand() === "criar") {
                const clanName = interaction.options.getString("nome");
                const clanTag = clanName.toLowerCase().replace(/ /g, '-');
                const clanIcon = "https://media.discordapp.net/attachments/925675983699312663/930652439445651487/download.png";

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (clan) return interaction.editReply("Você já tem um clan");

                const inClan = await Clan.findOne({ guild_id: interaction.guild.id, clan_members: interaction.user.id });
                if (inClan) return interaction.editReply("Você já está em um clan");

                const aClanN = await Clan.findOne({ guild_id: interaction.guild.id, clan_name: new RegExp(`^${escapeRegExp(clanName)}$`, 'i') });
                if (aClanN) return interaction.editReply("Este nome de clan já existe");

                const aClanT = await Clan.findOne({ guild_id: interaction.guild.id, clan_tag: new RegExp(`^${escapeRegExp(clanTag)}$`, 'i') });
                if (aClanT) return interaction.editReply("Este clan já existe");

                if (clanName.length > configs.clan.clan_character) return interaction.editReply(`Forneça um nome de clan menor que \`${configs.clan.clan_character}\` caracteres`);

                const newClan = new Clan({
                    guild_id: interaction.guild.id,
                    clan_name: clanName,
                    clan_tag: clanTag,
                    clan_icon: "https://pbs.twimg.com/profile_images/1255185031133306883/53zC1aBF_400x400.jpg",
                    clan_banner: "https://media.discordapp.net/attachments/925675983699312663/930652439445651487/download.png",
                    clan_owner: interaction.user.id,
                    clan_captain: [],
                    clan_created: Date.now(),
                    clan_members: [interaction.user.id],
                    clan_description: "Sem descrição",
                    clan_alliance: [],
                    clan_role: "",
                    clan_money: 0,
                    clan_level: 1,
                    member_limit: configs.clan.max_member,
                });

                await newClan.save().then(async () => {
                    await Member.updateOne({ guild_id: interaction.guild.id, user_id: interaction.user.id }, { $set: { clan_tag: clanTag } });
                    const embed = new EmbedBuilder()
                        .setTitle("Clan criado")
                        .setDescription(`Clan \`[${clanName}]\` foi criado`)
                        .setThumbnail(clanIcon)
                        .setColor("#3433d8")
                        .setFooter({ text: "DiscordBot | Clan" });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "excluir") {
                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");

                await clan.delete().then(async () => {
                    await Member.updateMany({ guild_id: interaction.guild.id, clan_tag: clan.clan_tag }, { $set: { clan_tag: '' } });
                    const embed = new EmbedBuilder()
                        .setTitle("Clan deletado")
                        .setDescription(`\`${interaction.user.tag}\` *deletou o clan: ${clan.clan_tag}*`)
                        .setThumbnail(clan.clan_icon)
                        .setColor("#3433d8")
                        .setFooter({ text: "DiscordBot | Clan" });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "depositar") {
                const args = interaction.options.getString("quantia");

                const filters = [
                    "+",
                    "-"
                ];

                for (const message in filters) {
                    if (args.includes(filters[message])) return interaction.editReply("Você não pode fazer isso!");
                }

                if (args != parseInt(args) && args != "tudo") return interaction.editReply("Forneça um valor válido ou tudo");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_members: interaction.user.id });
                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: interaction.user.id });

                if (args > user.money) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você não tem dinheiro suficiente para depositar este valor.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' })

                    return interaction.editReply({ embeds: [embed] });
                }

                if (args.toLowerCase() == 'tudo') {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você depositou \`$${numberWithCommas(user.money)}\` no banco do seu clan.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.editReply({ embeds: [embed] });

                    clan.clan_money += user.money;
                    user.money = 0;

                    await user.save();
                    await clan.save();
                } else {
                    clan.clan_money += parseInt(args);
                    user.money -= parseInt(args);

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você depositou \`$${numberWithCommas(args)}\` no banco do seu clan.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.editReply({ embeds: [embed] });

                    await user.save();
                    await clan.save();
                }
            }
            if (interaction.options.getSubcommand() === "sacar") {
                const args = interaction.options.getString("quantia");

                const filters = [
                    "+",
                    "-"
                ];

                for (const message in filters) {
                    if (args.includes(filters[message])) return interaction.editReply("Você não pode fazer isso!");
                }

                if (args != parseInt(args) && args != "tudo") return interaction.editReply("Forneça um valor válido ou tudo");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");

                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: interaction.user.id });

                if (args > clan.clan_money) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Seu clan não tem dinheiro suficiente para sacar esse valor.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    return interaction.editReply({ embeds: [embed] });
                }

                if (args.toLowerCase() == 'tudo') {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você retirou \`$${numberWithCommas(clan.clan_money)}\` do banco do seu clan.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.editReply({ embeds: [embed] });

                    user.money += clan.clan_money;
                    clan.clan_money = 0;

                    await user.save();
                    await clan.save();
                } else {
                    clan.clan_money -= parseInt(args);
                    user.money += parseInt(args);

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você retirou \`$${numberWithCommas(args)}\` do banco do seu clan.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.editReply({ embeds: [embed] });

                    await user.save();
                    await clan.save();
                }
            }
            if (interaction.options.getSubcommand() === "info") {
                let clanTag = interaction.options.getString("tag");
                let clanData = null;

                if (!clanTag) {
                    // Nenhuma tag fornecida, obtenha o clan do usuário
                    const member = await Member.findOne({ user_id: interaction.user.id });
                    if (member && member.clan_tag) {
                        clanTag = member.clan_tag;
                    } else {
                        return interaction.editReply("Você não está em nenhum clan no momento.");
                    }
                }

                clanData = await Clan.findOne({ guild_id: interaction.guild.id, clan_tag: new RegExp(`^${escapeRegExp(clanTag)}$`, 'i') });

                if (!clanData) {
                    return interaction.editReply("Clan não encontrado");
                }

                const embed = new EmbedBuilder()
                    .setAuthor({ name: `Clan ${clanData.clan_name}` })
                    .setColor('#3433d8')
                    .setDescription(`Use o comando \`/clan leaderboard\` para ver a posição do clan no rank`)
                    .addFields(
                        { name: "Nome:", value: `\`${clanData.clan_name}\``, inline: true },
                        { name: "Líder:", value: `\`${client.users.cache.get(clanData.clan_owner).username}\``, inline: true },
                        { name: "Level:", value: `\`${clanData.clan_level}\``, inline: true },
                        { name: "BetterMoney:", value: `\`$${numberWithCommas(clanData.clan_money)}\``, inline: true },
                        { name: "Criado:", value: `\`${humanizeDuration(Date.now() - clanData.clan_created, { language: 'pt', largest: 1 })} atrás\``, inline: true },
                        { name: "Aliança:", value: `\`${clanData.clan_alliance.length}/5\``, inline: true },
                        { name: "Membros:", value: `\`${clanData.clan_members.length}/${clanData.member_limit}\``, inline: true }
                    )
                    .setThumbnail(clanData.clan_icon)
                    .setTimestamp()
                    .setColor("#3433d8")
                    .setFooter({ text: "DiscordBot | Clan" });

                return interaction.editReply({ embeds: [embed] });
            }

            if (interaction.options.getSubcommand() === "promover") {
                const member = interaction.options.getUser("user");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");
                if (member.id === interaction.user.id) return interaction.editReply("Você não pode se promover");
                if (!clan.clan_members.includes(member.id)) {
                    return interaction.editReply("Este membro não está em seu clan");
                }

                const epromotemember = await Clan.findOne({ guild_id: interaction.guild.id, clan_captain: member.id });
                if (epromotemember) return interaction.editReply("Este membro já é um capitão");
                await clan.clan_captain.push(member.id);
                await clan.save();
                const embed = new EmbedBuilder()
                    .setTitle(`Clan ${clan.clan_tag}`)
                    .setDescription(`\`${member.tag}\` Foi promovido a **Capitão**`)
                    .setThumbnail(clan.clan_icon)
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Clan' })

                interaction.editReply({ embeds: [embed] });
            }
            if (interaction.options.getSubcommand() === "rebaixar") {
                const member = interaction.options.getUser("user");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");
                if (member.id === interaction.user.id) return interaction.editReply("Você não pode se rebaixar");
                if (!clan.clan_members.includes(member.id)) {
                    return interaction.editReply("Este membro não está em seu clan");
                }
                const isCaptain = clan.clan_captain.includes(member.id);
                if (!isCaptain) return interaction.editReply("Este membro não é um capitão");
                clan.clan_captain = clan.clan_captain.filter(captainId => captainId !== member.id);

                await clan.save();

                const embed = new EmbedBuilder()
                    .setTitle(`Clan ${clan.clan_tag}`)
                    .setDescription(`\`${member.tag}\` Foi rebaixado a **Membro**`)
                    .setThumbnail(clan.clan_icon)
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Clan' });

                interaction.editReply({ embeds: [embed] });
            }

            if (interaction.options.getSubcommand() === "convidar") {
                const member = interaction.options.getUser("user");

                if (member.id === interaction.user.id) return interaction.editReply("Você não pode se convidar");
                if (member.bot) return interaction.editReply("Você não pode convidar um BOT");
                const errorMessages = {
                    [interaction.user.id]: {
                        'requester': "Você já tem um convite de envio",
                        'receiver': "Você já tem um convite de recebimento"
                    },
                    [member.id]: {
                        'requester': "Este usuário já tem um convite pendente",
                        'receiver': "Este usuário já recebeu um convite"
                    }
                };

                for (let userId in errorMessages) {
                    for (let variable in errorMessages[userId]) {
                        if (variable === userId) {
                            interaction.editReply(errorMessages[userId][variable]);
                            return;
                        }
                    }
                }

                await client.CreateAndUpdate(interaction.guild.id, member.id)

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, $or: [{ clan_owner: interaction.user.id }, { clan_captain: interaction.user.id }] });
                if (!clan) return interaction.editReply("Você não tem acesso a este comando");

                if (clan.clan_members.includes(member.id)) return interaction.editReply("Este membro já está em seu clan");
                if (clan.clan_members.length >= clan.member_limit) return interaction.editReply("Seu clan está cheio");
                const simButton = new ButtonBuilder()
                    .setCustomId('sim')
                    .setLabel('Sim')
                    .setStyle(ButtonStyle.Success);

                const naoButton = new ButtonBuilder()
                    .setCustomId('nao')
                    .setLabel('Não')
                    .setStyle(ButtonStyle.Danger);

                const cancelButton = new ButtonBuilder()
                    .setCustomId('cancelar')
                    .setLabel('Cancelar')
                    .setStyle(ButtonStyle.Primary);

                const row = new ActionRowBuilder()
                    .addComponents(simButton, naoButton, cancelButton);

                const embeded = new EmbedBuilder()
                    .setTitle("Clan convite")
                    .setDescription(`\`${member.tag}\` *Clique em [Sim/Não] para responder!*`)
                    .setThumbnail(clan.clan_icon)
                    .setColor('#3433d8')
                    .setFooter({ text: `Clan Tag: ${clan.clan_tag} | Tempo de resposta: 30s` });

                const Boxed = await interaction.editReply({ embeds: [embeded], components: [row] });

                pendings[interaction.user.id] = member.id;

                const filter = i => {
                    i.deferUpdate();
                    return (i.customId === 'sim' && i.user.id === member.id) ||
                        (i.customId === 'nao' && i.user.id === member.id) ||
                        (i.customId === 'cancelar' && i.user.id === interaction.user.id);
                };

                const collector = interaction.channel.createMessageComponentCollector({ filter, time: 900000 });

                collector.on('collect', async i => {
                    let EmbedText;
                    if (i.customId === 'sim' && i.user.id === member.id) {
                        await clan.clan_members.push(member.id);

                        await clan.save().then(async () => {
                            EmbedText = new EmbedBuilder()
                                .setTitle("Convite Aceito")
                                .setDescription(`\`${member.tag}\` *aceitou o convite do seu clan: ${clan.clan_tag}*`)
                                .setThumbnail(clan.clan_icon)
                                .setColor('#008000')
                                .setFooter({ text: 'DiscordBot | Clan' })
                        });
                    } else if (i.customId === 'nao' && i.user.id === member.id) {
                        EmbedText = new EmbedBuilder()
                            .setTitle("Convite Recusado")
                            .setDescription(`\`${member.tag}\` *recusou o convite do seu clan*`)
                            .setThumbnail(clan.clan_icon)
                            .setColor('#3433d8')
                            .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });
                    }
                    else if (i.customId === 'cancelar' && i.user.id === interaction.user.id) {
                        EmbedText = new EmbedBuilder()
                            .setTitle("Convite Cancelado")
                            .setDescription(`O convite para \`${member.tag}\` foi cancelado.`)
                            .setThumbnail(clan.clan_icon)
                            .setColor('#ff0000')
                            .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });
                    }
                    delete pendings[interaction.user.id];
                    const simButtonDisabled = simButton.setDisabled(true);
                    const naoButtonDisabled = naoButton.setDisabled(true);
                    const cancelButtonDisabled = cancelButton.setDisabled(true);
                    const rowDisabled = new ActionRowBuilder()
                        .addComponents(simButtonDisabled, naoButtonDisabled, cancelButtonDisabled);
                    await Boxed.edit({ embeds: [EmbedText], components: [rowDisabled] });
                    return collector.stop();
                });

                collector.on('end', async (collected, reason) => {
                    if (reason === "time") {
                        delete pendings[interaction.user.id];
                        await Boxed.edit({ content: "Sem resposta.", embeds: [] })
                        return collector.stop();
                    }
                });
            }
            if (interaction.options.getSubcommand() === "expulsar") {
                const member = interaction.options.getUser("user");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");

                if (member.id === interaction.user.id) return interaction.editReply("Você não pode expulsar a si mesmo");
                if (!clan.clan_members.includes(member.id)) return interaction.editReply("Este membro não está em seu clan");
                if (clan.clan_members.length === 1) return interaction.editReply("Você não pode expulsar o último membro do seu clan");

                await clan.updateOne({ $pull: { clan_members: member.id } }).then(async () => {
                    await Member.updateOne({ guild_id: interaction.guild.id, user_id: member.id }, { $set: { clan_tag: '' } });
                    const embed = new EmbedBuilder()
                        .setTitle("Clan expulsar")
                        .setDescription(`\`${member.tag}\` *foi expulso do seu clan*`)
                        .setThumbnail(clan.clan_icon)
                        .setColor('#3433d8')
                        .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "sair") {
                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_members: interaction.user.id });
                if (!clan) return interaction.editReply("Você não está em um clan");

                const owner = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (owner) return interaction.editReply("Você não pode deixar seu clan enquanto for o proprietário");

                await clan.updateOne({ $pull: { clan_members: interaction.user.id } }).then(async () => {
                    await Member.updateOne({ guild_id: interaction.guild.id, user_id: interaction.user.id }, { $set: { clan_tag: '' } });
                    const embed = new EmbedBuilder()
                        .setTitle("Clan Sair")
                        .setDescription(`\`${interaction.user.tag}\` *deixou o clan*`)
                        .setThumbnail(clan.clan_icon)
                        .setColor('#3433d8')
                        .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "lista") {
                const type = interaction.options.getString("tipo");
                const userClan = await Clan.findOne({ guild_id: interaction.guild.id, $or: [{ clan_owner: interaction.user.id }, { clan_members: interaction.user.id }] });
                if (!userClan) return interaction.editReply({ content: "Você não está em um clã", ephemeral: true });

                let membersList = [];
                let title = '';
                if (type === 'listall') {
                    const allMembers = [userClan.clan_owner].concat(userClan.clan_captain, userClan.clan_members.filter(memberId => memberId !== userClan.clan_owner && !userClan.clan_captain.includes(memberId)));
                    const membersList = allMembers.map((memberId, index) => {
                        const isLeader = memberId === userClan.clan_owner;
                        const isCaptain = userClan.clan_captain.includes(memberId);
                        let roleTag = '';
                        if (isLeader) {
                            roleTag = ' (lider)';
                        } else if (isCaptain) {
                            roleTag = ' (capitão)';
                        }
                        return `${index + 1}. <@${memberId}>${roleTag}`;
                    });

                    const embed = new EmbedBuilder()
                        .setTitle('Lista de Membros do Clã')
                        .setDescription(membersList.join('\n'))
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.followUp({ embeds: [embed], ephemeral: true });
                } else {
                    switch (type) {
                        case 'leader':
                            title = 'Líder do Clã';
                            membersList.push(`1. <@${userClan.clan_owner}>`);
                            break;
                        case 'captain':
                            title = 'Capitães do Clã';
                            membersList = userClan.clan_captain.map((captainId, index) => `${index + 1}. <@${captainId}>`);
                            break;
                        case 'member':
                            title = 'Membros do Clã';
                            const filteredMembers = userClan.clan_members.filter(memberId => memberId !== userClan.clan_owner && !userClan.clan_captain.includes(memberId));
                            membersList = filteredMembers.map((memberId, index) => `${index + 1}. <@${memberId}>`);
                            break;
                        default:
                            return interaction.editReply({ content: "Tipo inválido. Escolha entre 'Líder', 'Capitão', 'Membro' ou 'Liste todos'.", ephemeral: true });
                    }
                    const embed = new EmbedBuilder()
                        .setTitle(`Lista de ${title}`)
                        .setDescription(membersList.join('\n') || 'Nenhum membro encontrado')
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Clan' });

                    interaction.followUp({ embeds: [embed], ephemeral: true });
                }
            }

            if (interaction.options.getSubcommand() === "transferir") {
                const member = interaction.options.getUser("user");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");

                if (member.id === interaction.user.id) return interaction.editReply("Você não pode transferir seu clan para si mesmo");
                if (member.bot) return interaction.editReply("Você não pode transferir seu clan para um BOT");

                clan.clan_owner = member.id;

                await clan.save().then(() => {
                    const embed = new EmbedBuilder()
                        .setTitle("Clan Transferência")
                        .setDescription(`\`${interaction.user.tag}\` *transferiu a posse do clan para* \`${member.tag}\``)
                        .setThumbnail(clan.clan_icon)
                        .setColor('#3433d8')
                        .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "aliança") {
                let clanName = interaction.options.getString("tag");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_tag: clanName });
                if (!clan) return interaction.editReply("clan não encontrado");

                let currentClan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });

                if (interaction.options._hoistedOptions.find(c => c.value === "add")) {
                    if (clan.clan_owner === interaction.user.id) return interaction.editReply("Você não pode adicionar seu próprio clan à sua aliança");

                    if (currentClan.clan_alliance.length >= configs.clan.max_alliance) return interaction.editReply("Sua aliança está cheia");
                    if (currentClan.clan_alliance.includes(clan.clan_tag)) return interaction.editReply("Este clan já está em sua aliança");

                    await currentClan.clan_alliance.push(clan.clan_name);
                    await currentClan.save().then(() => {
                        const embed = new EmbedBuilder()
                            .setTitle("Aliança de Clan")
                            .setDescription(`\`${clan.clan_name}\` *foi adicionado à sua aliança*`)
                            .setThumbnail(clan.clan_icon)
                            .setColor('#3433d8')
                            .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                        return interaction.editReply({ embeds: [embed] });
                    });
                }

                if (interaction.options._hoistedOptions.find(c => c.value === "remove")) {
                    if (clan.clan_owner === interaction.user.id) return interaction.editReply("Você não pode remover seu próprio clan para sua aliança");

                    if (!currentClan.clan_alliance.includes(clan.clan_name)) return interaction.editReply("Este clan não está em sua aliança");

                    await currentClan.clan_alliance.splice(currentClan.clan_alliance.indexOf(clan.clan_name), 1);
                    await currentClan.save().then(() => {
                        const embed = new EmbedBuilder()
                            .setTitle("Aliança de Clan")
                            .setDescription(`\`${clan.clan_name}\` *foi removido da sua aliança*`)
                            .setThumbnail(clan.clan_icon)
                            .setColor('#3433d8')
                            .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                        return interaction.editReply({ embeds: [embed] });
                    });
                }
            }
            if (interaction.options.getSubcommand() === "icon") {
                let args = interaction.options.getString("imagem");

                const clan = await Clan.findOne({ guild_id: interaction.guild.id, clan_owner: interaction.user.id });
                if (!clan) return interaction.editReply("Você não é o dono do clan");

                if (!args.startsWith("http")) return interaction.editReply("*Forneça um link válido*");
                let ends = [".png", ".gif", ".jpg", ".jpeg", ".webp"];
                if (!ends.some(e => args.endsWith(e))) return interaction.editReply(`*Forneça uma imagem válida*, *\`Terminar com ${ends.join(", ")}\`*`);

                clan.clan_icon = args;
                await clan.save().then(() => {
                    const embed = new EmbedBuilder()
                        .setTitle("Clan Icon")
                        .setDescription(`\`${interaction.user.tag}\` mudou o ícone de seu clan`)
                        .setThumbnail(clan.clan_icon)
                        .setColor('#3433d8')
                        .setFooter({ text: `Clan Tag: ${clan.clan_tag}` });

                    return interaction.editReply({ embeds: [embed] });
                });
            }
            if (interaction.options.getSubcommand() === "level") {
                const args = interaction.options.getInteger("página");

                const clan = await Clan.find({ guild_id: interaction.guild.id });

                let pagesNum = Math.ceil(clan.length / 10);
                if (pagesNum === 0) pagesNum = 1;

                /// Sort by Levels

                clan.sort((a, b) => {
                    return b.clan_level - a.clan_level;
                });

                const clanStrings = [];
                for (let i = 0; i < clan.length; i++) {
                    const e = clan[i];
                    const user = await client.users.fetch(e.clan_owner).catch(err => console.error(err));
                    if (user) {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(Level ${e.clan_level})\` • ${user.tag}
                            `);
                    } else {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(Level ${e.clan_level})\` • Usuário não encontrado
                            `);
                    }
                }

                const pages = [];
                for (let i = 0; i < pagesNum; i++) {
                    const str = clanStrings.slice(i * 10, i * 10 + 10).join('');

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: `Top Level de Clans`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
                        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                        .setColor('#3433d8')
                        .setDescription(`${str == '' ? '  Sem Clans' : '\n' + str}`)
                        .setFooter({ text: `Página • ${i + 1}/${pagesNum} | ${clan.length} • Total Clans` });

                    pages.push(embed);
                }

                if (!args) {
                    if (pages.length == pagesNum && clan.length > 10) ClanPage(client, interaction, pages, 30000, clan.length);
                    else return interaction.editReply({ embeds: [pages[0]] });
                }
                else {
                    if (isNaN(args)) return interaction.editReply('A página deve ser um número.');
                    if (args > pagesNum) return interaction.editReply(`Existem apenas ${pagesNum} páginas disponíveis.`);
                    const pageNum = args == 0 ? 1 : args - 1;
                    return interaction.editReply({ embeds: [pages[pageNum]] });
                }
            }
            if (interaction.options.getSubcommand() === "tempo") {
                const args = interaction.options.getInteger("página");

                const clan = await Clan.find({ guild_id: interaction.guild.id });
                let pagesNum = Math.ceil(clan.length / 10);
                if (pagesNum === 0) pagesNum = 1;

                const clanStrings = [];
                for (let i = 0; i < clan.length; i++) {
                    const e = clan[i];
                    const user = await client.users.fetch(e.clan_owner).catch(err => console.error(err));
                    if (user) {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`[${humanizeDuration(Date.now() - e.clan_created, { largest: 1 })}]\` • ${user.tag}
                                `);
                    } else {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`[${humanizeDuration(Date.now() - e.clan_created, { largest: 1 })}]\` • Usuário não encontrado
                                `);
                    }
                }

                const pages = [];
                for (let i = 0; i < pagesNum; i++) {
                    const str = clanStrings.slice(i * 10, i * 10 + 10).join('');

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: `Clan's - ${interaction.guild.name}`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
                        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                        .setDescription(`${str == '' ? '  Sem Clans' : '\n' + str}`)
                        .setColor('#3433d8')
                        .setFooter({ text: `Página • ${i + 1}/${pagesNum} | ${clan.length} • Total Clans` });

                    pages.push(embed);
                }

                if (!args) {
                    if (pages.length == pagesNum && clan.length > 10) ClanPage(client, interaction, pages, 30000, clan.length);
                    else return interaction.editReply({ embeds: [pages[0]] });
                }
                else {
                    if (isNaN(args)) return interaction.editReply('A página deve ser um número.');
                    if (args > pagesNum) return interaction.editReply(`Existem apenas ${pagesNum} páginas disponíveis.`);
                    const pageNum = args == 0 ? 1 : args - 1;
                    return interaction.editReply({ embeds: [pages[pageNum]] });
                }
            }
            if (interaction.options.getSubcommand() === "membro") {
                const args = interaction.options.getInteger("página");

                const clan = await Clan.find({ guild_id: interaction.guild.id });

                let pagesNum = Math.ceil(clan.length / 10);
                if (pagesNum === 0) pagesNum = 1;

                /// Sort by Members Counts

                clan.sort((a, b) => {
                    return b.clan_members.length - a.clan_members.length;
                });

                const clanStrings = [];
                for (let i = 0; i < clan.length; i++) {
                    const e = clan[i];
                    const user = await client.users.fetch(e.clan_owner).catch(err => console.error(err));
                    if (user) {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(Membro ${e.clan_members.length})\` • ${user.tag}
                            `);
                    } else {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(Membro ${e.clan_members.length})\` • Usuário não encontrado
                            `);
                    }
                }

                const pages = [];
                for (let i = 0; i < pagesNum; i++) {
                    const str = clanStrings.slice(i * 10, i * 10 + 10).join('');

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: `Top Membros de Clans`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
                        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                        .setColor('#3433d8')
                        .setDescription(`${str == '' ? '  Sem Clans' : '\n' + str}`)
                        .setFooter({ text: `Páginas • ${i + 1}/${pagesNum} | ${clan.length} • Total Clans` });

                    pages.push(embed);
                }

                if (!args) {
                    if (pages.length == pagesNum && clan.length > 10) ClanPage(client, interaction, pages, 30000, clan.length);
                    else return interaction.editReply({ embeds: [pages[0]] });
                }
                else {
                    if (isNaN(args)) return interaction.editReply('A página deve ser um número.');
                    if (args > pagesNum) return interaction.editReply(`Existem apenas ${pagesNum} páginas disponíveis.`);
                    const pageNum = args == 0 ? 1 : args - 1;
                    return interaction.editReply({ embeds: [pages[pageNum]] });
                }
            }
            if (interaction.options.getSubcommand() === "bettermoney") {
                const args = interaction.options.getInteger("página");

                const clan = await Clan.find({ guild_id: interaction.guild.id });

                let pagesNum = Math.ceil(clan.length / 10);
                if (pagesNum === 0) pagesNum = 1;

                /// Sort by Money

                clan.sort((a, b) => {
                    return b.clan_money - a.clan_money;
                });

                const clanStrings = [];
                for (let i = 0; i < clan.length; i++) {
                    const e = clan[i];
                    const user = await client.users.fetch(e.clan_owner).catch(err => console.error(err));
                    if (user) {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(BetterMoney $${numberWithCommas(e.clan_money)})\` • ${user.tag}
                            `);
                    } else {
                        clanStrings.push(
                            `**${i + 1}. ${e.clan_name}** \`(BetterMoney $${numberWithCommas(e.clan_money)})\` • Usuário não encontrado
                            `);
                    }
                }

                const pages = [];
                for (let i = 0; i < pagesNum; i++) {
                    const str = clanStrings.slice(i * 10, i * 10 + 10).join('');

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: `Top BetterMoney dos Clans`, iconURL: interaction.guild.iconURL({ dynamic: true }) })
                        .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                        .setColor('#3433d8')
                        .setDescription(`${str == '' ? '  Sem Clans' : '\n' + str}`)
                        .setFooter({ text: `Página • ${i + 1}/${pagesNum} | ${clan.length} • Total Clans` });

                    pages.push(embed);
                }

                if (!args) {
                    if (pages.length == pagesNum && clan.length > 10) ClanPage(client, interaction, pages, 30000, clan.length);
                    else return interaction.editReply({ embeds: [pages[0]] });
                }
                else {
                    if (isNaN(args)) return interaction.editReply('A página deve ser um número.');
                    if (args > pagesNum) return interaction.editReply(`Existem apenas ${pagesNum} páginas disponíveis.`);
                    const pageNum = args == 0 ? 1 : args - 1;
                    return interaction.editReply({ embeds: [pages[pageNum]] });
                }
            }

            console.log("[DATABASE] Consulta de documentos do MongoDB concluída!");
        } catch (err) {
            console.error("[ERROR] Erro ao consultar documentos do MongoDB:", err);
        }
    },
};
function numberWithCommas(x) {
    return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
