const { EmbedBuilder, ApplicationCommandOptionType } = require("discord.js");
const Member = require("../../../Schemas/member");
const moment = require('moment');

module.exports = {
    name: "relatorio",
    description: "Relatório de Punções",
    type: 1,
    options: [
        {
            name: "user",
            description: "O usuário que você deseja obter o relatório",
            type: ApplicationCommandOptionType.User,
            required: true,
        }
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000004" // value ban_members
    },
    run: async (client, interaction) => {
        const user = interaction.options.getUser("user");

        try {

            await interaction.deferReply({ ephemeral: true });

            const userDocument = await Member.findOne({ guild_id: interaction.guild.id, user_id: user.id });
            if (!userDocument || userDocument.punishments.length === 0) {
                return interaction.editReply("Este usuário não tem punições registradas.");
            }
            let totalPunishments = userDocument.punishments.length;

            const embed = new EmbedBuilder()
                .setTitle(`<:rules1:1161889051415171164> | **__Relatório de punições__**`)
                .setColor('#3433d8')
                .setFooter({ text: 'DiscordBot | Moderação' });

            const userTag = `ㅤ<:usertimout:1161889059380150334> **Usuário:** ${user.tag}
            ㅤ<:usertimout:1161889059380150334> **Score:** ${userDocument.score}
            ㅤ<:usertimout:1161889059380150334> **Taxa de Infração:** ${userDocument.infraction_rate}
            ㅤ<:usertimout:1161889059380150334> **Total de Infrações:** ${totalPunishments}
                `;
            embed.addFields({ name: '\u200b', value: userTag })
            userDocument.punishments.forEach((punishment, index) => {
                const description = `
ㅤ**__Punição ${index + 1}__**
ㅤ<:membrotimout:1161889063490560000> **Nome:** ${punishment.staff_name}
ㅤ<:membrotimout:1161889063490560000> **Staff ID:** ${punishment.staff_id}
ㅤ<:membrotimout:1161889063490560000> **Data:** ${moment(punishment.timestamp).format('MM/DD/YYYY hh:mm:ss A')}

ㅤ<:userban:1161889057991819365> **Motivo:** ${punishment.reason}
ㅤ<:userban:1161889057991819365> **Ação:** ${punishment.action}
                `; // Data é bugada, está certo vai vir DD/MM/YYYY mesmo
                embed.addFields(
                    { name: '\u200b', value: description }

                );
            });

            if (userDocument.infraction_rate > 1000) {
                const warning = `
            ㅤ**__Aviso de Excesso de Punições__**
            ㅤ<:warning:1161889063490560000> Este usuário atingiu **__${userDocument.infraction_rate}__** IR - Infraction Rate e pode ser banido a qualquer momento - Saiba mais em /wiki rate
            ㅤ<:warning:1161889063490560000> O score de vida de ${user.tag} está comprometido, impactando sua capacidade de ganhar recompensas e negociar - Saiba mais em /wiki score
                `;
                embed.addFields({ name: '\u200b', value: warning });
            }

            interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            interaction.editReply("Ocorreu um erro ao recuperar o relatório de punições.");
        }
    }
};