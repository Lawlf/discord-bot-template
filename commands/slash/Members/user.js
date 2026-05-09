const { EmbedBuilder, ApplicationCommandOptionType, ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
const moment = require('moment');
const Clan = require('../../../Schemas/clan');
const axios = require('axios');

async function sendUserInfo(interaction, client, member) {
    const userTag = member.user ? `${member.user.username}#${member.user.discriminator}` : interaction.user.tag;
    const username = userTag.split('#')[0];
    const userID = member ? member.id : interaction.user.id;
    const avatarURL = await getUserAvatarUrl(userID, client.token);
    const highestRole = member.roles.highest;
    const userClan = await Clan.findOne({ clan_members: userID, guild_id: interaction.guild.id });
    let bot = member ? member.bot : interaction.user.bot;
    bot = bot ? 'Sim' : 'Não';

    const embed = new EmbedBuilder()
        .setTitle('**Informações do Usuário:**')
        .setThumbnail(avatarURL)
        .addFields(
            {
                name: "**Nome**",
                value: `${username}`,
                inline: true
            },
            {
                name: "**ID**",
                value: `\`${userID}\``,
                inline: true
            },
            {
                name: `**Cargo mais alto**`,
                value: `<@&${highestRole.id}>`,
                inline: true
            },
            {
                name: `**Clan**`,
                value: userClan ? `[${userClan.clan_name}]` : `[Nenhum]`,
                inline: true
            },
            {
                name: "**É um bot?**",
                value: `${bot}`,
                inline: true
            }
        )
        .setColor('#3433d8')
        .setFooter({ text: 'DiscordBot | Usuários' });

    await interaction.reply({
        embeds: [embed],
        ephemeral: true,
    });

    startCollector(interaction, client, avatarURL, username, userID);
}
function startCollector(interaction, client, avatarURL, username, userID) {
    const filter = (i) => i.customId.startsWith('avatar') || i.customId.startsWith('banner');

    const collector = interaction.channel.createMessageComponentCollector({
        filter,
        time: 60000,
        dispose: true,
    });

    collector.on('collect', async (i) => {
        await i.deferUpdate();

        if (i.customId.startsWith('avatar')) {
            const AvatarLink = new ButtonBuilder()
                .setLabel('Abrir avatar no navegador')
                .setURL(avatarURL)
                .setStyle(ButtonStyle.Link);

            const row = new ActionRowBuilder().addComponents(AvatarLink);
            await i.followUp({
                embeds: [
                    new EmbedBuilder()
                        .setTitle(`**${username}**`)
                        .setImage(avatarURL)
                        .setColor('#3433d8')
                        .setFooter({ text: 'DiscordBot | Usuários' })
                ],
                components: [row],
                ephemeral: true
            });
        }
        if (i.customId.startsWith('banner')) {
            const bannerURL = await getUserBannerUrl(userID, client.token);
            if (bannerURL) {
                const BannerLink = new ButtonBuilder()
                    .setLabel('Abrir banner no navegador')
                    .setURL(bannerURL)
                    .setStyle(ButtonStyle.Link);

                const row = new ActionRowBuilder().addComponents(BannerLink);
                await i.followUp({
                    embeds: [
                        new EmbedBuilder()
                            .setTitle(`**${username}**`)
                            .setImage(bannerURL)
                            .setColor('#3433d8')
                            .setFooter({ text: 'DiscordBot | Usuários' })
                    ],
                    components: [row],
                    ephemeral: true
                });
            }
        }
    });
    collector.on('end', (collected) => {
    });
}

async function sendAvatarInfo(interaction, client, member) {
    const username = member ? `${member.user.username}#${member.user.discriminator}` : interaction.user.tag;
    const userID = member ? member.id : interaction.user.id;
    const avatarURL = await getUserAvatarUrl(userID, client.token);

    const AvatarLink = new ButtonBuilder()
        .setLabel('Abrir avatar no navegador')
        .setURL(avatarURL)
        .setStyle(ButtonStyle.Link);

    const row = new ActionRowBuilder().addComponents(AvatarLink);
    await interaction.reply({
        embeds: [
            new EmbedBuilder()
                .setTitle(`**${username}**`)
                .setImage(avatarURL)
                .setColor('#3433d8')
                .setFooter({ text: 'DiscordBot | Usuários' })
        ],
        components: [row],
        ephemeral: true
    });
}

async function sendBannerInfo(interaction, client, member) {
    const userID = member ? member.id : interaction.user.id;
    const username = member ? `${member.user.username}#${member.user.discriminator}` : interaction.user.tag;
    const bannerURL = await getUserBannerUrl(userID, client.token);

    if (bannerURL) {
        const BannerLink = new ButtonBuilder()
            .setLabel('Abrir banner no navegador')
            .setURL(bannerURL)
            .setStyle(ButtonStyle.Link);

        const row = new ActionRowBuilder().addComponents(BannerLink);
        await interaction.reply({
            embeds: [
                new EmbedBuilder()
                    .setTitle(`**${username}**`)
                    .setImage(bannerURL)
                    .setColor('#3433d8')
                    .setFooter({ text: 'DiscordBot | Usuários' })
            ],
            components: [row],
            ephemeral: true
        });
    } else {
        await interaction.followUp({
            content: 'O usuário não possui um banner.',
            ephemeral: true
        });
    }
}

module.exports = {
    name: "user",
    description: "Informações do usuário",
    type: 1,
    options: [
        {
            name: "info",
            description: "Visualizar Informações de Usuário",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "Usuário a visualizar informações",
                    type: ApplicationCommandOptionType.User,
                    required: false,
                }
            ],
        },
        {
            name: "avatar",
            description: "Visualizar Avatar de Usuário",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "Usuário a visualizar avatar",
                    type: ApplicationCommandOptionType.User,
                    required: false,
                }
            ],
        },
        {
            name: "banner",
            description: "Visualizar Banner de Usuário",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "user",
                    description: "Usuário a visualizar banner",
                    type: ApplicationCommandOptionType.User,
                    required: false,
                }
            ],
        },
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000008000000"
    },
    run: async (client, interaction, config, db) => {
        const member = interaction.options.getMember('user') || interaction.member;

        switch (interaction.options.getSubcommand()) {
            case "info":
                await sendUserInfo(interaction, client, member);
                break;
            case "avatar":
                await sendAvatarInfo(interaction, client, member);
                break;
            case "banner":
                await sendBannerInfo(interaction, client, member);
                break;
        }
    },
};
async function getUserAvatarUrl(userID, token) {
    try {
        const response = await axios.get(`https://discord.com/api/v10/users/${userID}`, {
            headers: {
                'Authorization': `Bot ${token}`,
            },
        });

        const user = response.data;
        if (user.avatar) {
            return `https://cdn.discordapp.com/avatars/${userID}/${user.avatar}.png?size=512`;
        } else {
            const defaultAvatarNumber = parseInt(user.discriminator) % 5;
            return `https://cdn.discordapp.com/embed/avatars/${defaultAvatarNumber}.png?size=512`;
        }

    } catch (error) {
        console.error('Failed to fetch user data:', error);
        return null;
    }
}

async function getUserBannerUrl(userID, token) {
    try {
        const response = await axios.get(`https://discord.com/api/v10/users/${userID}`, {
            headers: {
                'Authorization': `Bot ${token}`,
            },
        });

        const user = response.data;
        return user.banner ? `https://cdn.discordapp.com/banners/${userID}/${user.banner}.gif?size=512` : null;
    } catch (error) {
        console.error('Failed to fetch user data:', error);
        return null;
    }
}
