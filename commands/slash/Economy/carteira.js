const { EmbedBuilder, ApplicationCommandOptionType } = require("discord.js");
const Member = require("../../../Schemas/member");
const { databaseLogger, errorLogger } = require("../../../logger");

module.exports = {
    name: "carteira",
    description: "Sistema da Moeda DiscordBot",
    type: 1,
    options: [
        {
            name: "view",
            description: "Visualizar BetterMoney",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "O nome do usuário que você quer ver a quantia de BetterMoney",
                    type: ApplicationCommandOptionType.User,
                    required: false,
                }
            ],
        },
        {
            name: "pagar",
            description: "Pagar outro usuário.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "quantia",
                    description: "A quantia que você quer pagar.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                },
                {

                    name: "user",
                    description: "Usuário que você irá pagar.",
                    type: ApplicationCommandOptionType.User,
                    required: true,
                },
            ]
        },
        {
            name: "depositar",
            description: "Depositar dinheiro no banco.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "quantia",
                    description: "A quantia que você quer depositar.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                },
            ]
        },
        {
            name: "retirar",
            description: "Retirar dinheiro no banco.",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "quantia",
                    description: "A quantia que você quer retirar.",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                },
            ]
        },
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000008000000"
    },
    run: async (client, interaction, config) => {
        databaseLogger.info("[DATABASE] Consultando documentos do MongoDB...");

        try {
            await interaction.deferReply({ ephemeral: false });
            if (interaction.options.getSubcommand() === "view") {
                const member = interaction.options.getUser("user");
                const staff = interaction.member;
                const mention = member ? member.id : interaction.user.id;

                const bot = member ? member.bot : interaction.user.bot;
                if (bot) return interaction.editReply("Você não pode verificar o dinheiro dos bots");
                const avatarURL = member ? member.displayAvatarURL({ format: "png", size: 512 }) : interaction.user.displayAvatarURL({ format: "png", size: 512 });
                const userTag = member ? member.tag : interaction.user.tag;

                await client.CreateAndUpdate(interaction.guild.id, mention)

                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: mention });

                const embed = new EmbedBuilder()
                    .setAuthor({ name: userTag, iconURL: avatarURL })
                    .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                    .setDescription(`Use o comando \`/leaderboard\` para visualizar sua classificação.`)
                    .addFields({ name: "BetterMoney:", value: `\`$${numberWithCommas(user.money)}\``, inline: true })
                    .addFields({ name: "Bank:", value: `\`$${numberWithCommas(user.bank)}\``, inline: true })
                    .addFields({ name: "Total:", value: `\`$${numberWithCommas(user.money + user.bank)}\``, inline: true })
                    .setTimestamp()
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Economia' });

                return interaction.editReply({ embeds: [embed] });
            }
            if (interaction.options.getSubcommand() === "pagar") {
                const args = interaction.options.getString("quantia");

                const filters = [
                    "+",
                    "-"
                ];
                for (const message in filters) {
                    if (args.includes(filters[message])) return interaction.editReply("Você não pode fazer isso!");
                }
                if (args != parseInt(args) && args != "tudo") return interaction.editReply("Por favor, forneça um valor válido ou tudo");

                const member = interaction.options.getUser("user");
                if (member.id === interaction.user.id) return interaction.editReply("Você não pode pagar a si mesmo.");
                if (member.bot) return interaction.editReply("Você não pode pagar bots.");

                await client.CreateAndUpdate(interaction.guild.id, member.id)

                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: interaction.user.id });
                const target = await Member.findOne({ guild_id: interaction.guild.id, user_id: member.id });

                if (args > user.money) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você não tem dinheiro suficiente para pagar esse valor.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    return interaction.editReply({ embeds: [embed] });
                }

                if (user.money < -1) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você tem dinheiro negativo!`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    return interaction.editReply({ embeds: [embed] });
                }

                if (args.toLowerCase() == 'tudo') {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você pagou \`$${numberWithCommas(user.money)}\` para ${member}.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    target.money += user.money;
                    user.money = 0;

                    await target.save();
                    await user.save();
                } else {
                    target.money += parseInt(args);
                    user.money -= parseInt(args);

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você pagou \`$${numberWithCommas(args)}\` para ${member}.`)
                        .setTimestamp()
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    await target.save();
                    await user.save();
                }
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

                if (args != parseInt(args) && args != "all") return interaction.editReply("Forneça um valor válido ou todos");

                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: interaction.user.id });

                if (args > user.money) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você não tem dinheiro suficiente para depositar esse valor.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    return interaction.editReply({ embeds: [embed] });
                }

                if (args.toLowerCase() == 'all') { /// DEPOSIT ALL
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você depositou \`$${numberWithCommas(user.money)}\` em seu banco.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    user.bank += user.money;
                    user.money = 0;

                    await user.save();
                } else { /// DEPOSIT AMOUNT
                    user.money -= parseInt(args);
                    user.bank += parseInt(args);

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você depositou \`$${numberWithCommas(user.bank)}\` em seu banco.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    await user.save();
                }
            }
            if (interaction.options.getSubcommand() === "retirar") {
                const args = interaction.options.getString("quantia");

                const filters = [
                    "+",
                    "-"
                ];
                for (const message in filters) {
                    if (args.includes(filters[message])) return interaction.editReply("Você não pode fazer isso!");
                }

                if (args != parseInt(args) && args != "all") return interaction.editReply("Forneça um valor válido ou todos");

                const user = await Member.findOne({ guild_id: interaction.guild.id, user_id: interaction.user.id });

                if (args > user.bank) {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você não tem dinheiro suficiente para sacar esse valor.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    return interaction.editReply({ embeds: [embed] });
                }

                if (args.toLowerCase() == 'all') {
                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você retirou \`$${numberWithCommas(args)}\` do seu banco.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    user.money += user.bank;
                    user.bank = 0;

                    await user.save();
                } else {
                    user.money += parseInt(args);
                    user.bank -= parseInt(args);

                    const embed = new EmbedBuilder()
                        .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.avatarURL({ dynamic: true }) })
                        .setDescription(`Você retirou \`$${numberWithCommas(args)}\` do seu banco.`)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Economia' });

                    interaction.editReply({ embeds: [embed] });

                    await user.save();
                }
            }

            databaseLogger.info("[DATABASE] Consulta de documentos do MongoDB concluída!");
        } catch (err) {
            errorLogger.info("[ERROR] Erro ao consultar documentos do MongoDB:", err);
        }
    }
};

function numberWithCommas(x) {
    return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}