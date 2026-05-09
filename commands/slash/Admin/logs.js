const { ButtonBuilder, ButtonStyle, ActionRowBuilder, DiscordAPIError, ApplicationCommandOptionType } = require("discord.js");
const fs = require('fs');
const path = require('path');

module.exports = {
    name: "logs",
    description: "Acessa as logs do servidor",
    type: 1,
    options: [
        {
            name: 'botstatus',
            description: 'Logs de status do bot',
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: 'commands',
            description: 'Logs de comandos',
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: 'database',
            description: 'Logs do banco de dados',
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: 'error',
            description: 'Logs de erros',
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: 'interaction',
            description: 'Logs de interaction',
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: 'rss',
            description: 'Logs de rss',
            type: ApplicationCommandOptionType.Subcommand,
        },
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000008"
    },
    run: async (client, interaction, config, db) => {
        const subcommand = interaction.options.getSubcommand();
        let logFileName;
        switch (subcommand) {
            case 'botstatus':
                logFileName = 'botStatusLogger.log';
                break;
            case 'commands':
                logFileName = 'commandsLogger.log';
                break;
            case 'database':
                logFileName = 'databaseLogger.log';
                break;
            case 'error':
                logFileName = 'errorLogger.log';
                break;
            case 'interaction':
                logFileName = 'interactionLogger.log';
                break;
            case 'rss':
                logFileName = 'rssLogger.log';
                break;
            default:
                await interaction.reply({ content: 'Subcomando não reconhecido', ephemeral: true });
                return;
        }
        await handleLogs(interaction, logFileName);
    }
};

async function handleLogs(interaction, logFileName) {
    let currentPage = 0;
    let filter = '';

    function getLogPage(pageNumber, filter) {
        const logFilePath = path.resolve(__dirname, '..', '..', '..', 'serverLogger', logFileName);
        const logData = fs.readFileSync(logFilePath, 'utf8');
        const logLines = logData.split('\n').reverse().filter(line => filter ? line.includes(filter) : true);
        if (logLines.length === 0) {
            return "[Nenhuma log foi encontrada]";
        }
        const start = pageNumber * 10;
        const end = start + 10;
        const hasMorePages = logLines.length > end;
        return { logPage: logLines.slice(start, end).map(line => formatLogLine(line)).join('\n'), hasMorePages };
    }

    function formatLogLine(line) {
        return line.replace(/\|/g, ' | ');
    }

    async function updateInteraction() {
        const { logPage, hasMorePages } = getLogPage(currentPage, filter);
        nextButton.setDisabled(!hasMorePages);
        previousButton.setDisabled(currentPage === 0);
        const row = new ActionRowBuilder()
            .addComponents(previousButton, nextButton, filterButton, resetButton);
        return interaction.editReply({ content: `\`\`\`${logPage}\`\`\``, components: [row] });
    }

    const { logPage, hasMorePages } = getLogPage(currentPage, filter);

    const previousButton = new ButtonBuilder()
        .setCustomId('previous')
        .setLabel('Anterior')
        .setStyle(ButtonStyle.Primary)
        .setDisabled();

    const nextButton = new ButtonBuilder()
        .setCustomId('next')
        .setLabel('Próxima')
        .setStyle(ButtonStyle.Primary)
        .setDisabled(!hasMorePages);

    const filterButton = new ButtonBuilder()
        .setCustomId('filter')
        .setLabel('Filtrar')
        .setStyle(ButtonStyle.Secondary);

    const resetButton = new ButtonBuilder()
        .setCustomId('reset')
        .setLabel('Reset')
        .setStyle(ButtonStyle.Danger);

    const row = new ActionRowBuilder()
        .addComponents(previousButton, nextButton, filterButton, resetButton);
    await interaction.reply({ content: `\`\`\`${logPage}\`\`\``, components: [row], ephemeral: true });

    const buttonFilter = i => {
        i.deferUpdate();
        return i.customId === 'previous' || i.customId === 'next' || i.customId === 'filter' || i.customId === 'reset';
    };
    const collector = interaction.channel.createMessageComponentCollector({ filter: buttonFilter, time: 60000 });

    collector.on('collect', async i => {
        if (i.customId === 'filter') {
            await interaction.followUp({ content: 'Digite o filtro ou o número da página:', ephemeral: true });
            const responseFilter = await interaction.channel.awaitMessages({ max: 1, time: 60000 });
            const message = responseFilter.first();
            const responseContent = message.content;
            await message.delete();
            if (!isNaN(responseContent)) {
                currentPage = Math.max(0, parseInt(responseContent) - 1);
            } else {
                filter = responseContent;
            }
            await updateInteraction();
            const { logPage } = getLogPage(currentPage, filter);
            await interaction.editReply({ content: `\`\`\`${logPage}\`\`\``, components: [row] });
        } else if (i.customId === 'reset') {
            currentPage = 0;
            filter = '';
            const { logPage } = getLogPage(currentPage, filter);
            await updateInteraction();
            await interaction.editReply({ content: `\`\`\`${logPage}\`\`\``, components: [row] });
        } else if (i.customId === 'previous') {
            currentPage = Math.max(currentPage - 1, 0);
            const { logPage } = getLogPage(currentPage, filter);
            await updateInteraction();
            await interaction.editReply({ content: `\`\`\`${logPage}\`\`\``, components: [row] });
        } else if (i.customId === 'next') {
            currentPage++;
            const { logPage } = getLogPage(currentPage, filter);
            await updateInteraction();
            await interaction.editReply({ content: `\`\`\`${logPage}\`\`\``, components: [row] });
        }
    });

    collector.on('end', collected => {
        collector.stop();
    });
}
