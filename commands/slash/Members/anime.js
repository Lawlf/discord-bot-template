const { EmbedBuilder, ApplicationCommandOptionType, ButtonStyle, ButtonBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const axios = require('axios');
const { TranslationServiceClient } = require('@google-cloud/translate');
const config = require('../../../config/config.js');
process.env.GOOGLE_APPLICATION_CREDENTIALS = config.GOOGLE_APPLICATION_CREDENTIALS;
const translator = new TranslationServiceClient();
const axiosRetry = require('axios-retry');
axiosRetry(axios, { retries: 3 });
class UserState {
    constructor(userId) {
        this.userId = userId;
        this.userPages = 1;
        this.userSortOptions = [];
        this.shownAnimes = [];
        this.unshownAnimes = [];
        this.userLastGenre = [];
    }
}
const collectors = {};
const userStates = {};
const animesAdded = new Set();

function getUserState(userId) {
    if (!userStates[userId]) {
        userStates[userId] = new UserState(userId);
    }
    return userStates[userId];
}

function capitalize(str) {
    return str.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
}
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}
function buildTranslateList(animeAttributes, genres) {
    const list = [];
    if (animeAttributes.synopsis) list.push(animeAttributes.synopsis);
    if (animeAttributes.status) {
        const modifiedStatus = capitalize(animeAttributes.status.replace('current', 'ongoing'));
        list.push(modifiedStatus);
    }
    if (animeAttributes.subtype !== 'OVA' || animeAttributes.subtype !== 'ONA') list.push(capitalize(animeAttributes.subtype));
    if (genres) list.push(genres.split(', ').map(genre => capitalize(genre)).join(', '));
    if (animeAttributes.status === 'current' && animeAttributes.nextReleaseDate) list.push(capitalize(animeAttributes.nextReleaseDate));
    return list;
}
function generateUniqueId(userId, page) {
    let timestamp = Date.now();
    return `${userId}_${page}_${timestamp}`;
}
function buildGenresSelectMenu(uniqueId) {
    const genresOptions = [
        { label: 'Ação', value: 'Action' },
        { label: 'Aventura', value: 'Adventure' },
        { label: 'Artes Marciais', value: 'Martial-Arts' },
        { label: 'Comédia', value: 'Comedy' },
        { label: 'Drama', value: 'Drama' },
        { label: 'Ecchi', value: 'Ecchi' },
        { label: 'Esportes', value: 'Sports' },
        { label: 'Harém', value: 'Harem' },
        { label: 'Horror', value: 'Horror' },
        { label: 'Magia', value: 'Magic' },
        { label: 'Mistério', value: 'Mystery' },
        { label: 'Mecha', value: 'Mecha' },
        { label: 'Musical', value: 'Music' },
        { label: 'Policial', value: 'Police' },
        // { label: 'Paródia', value: 'Parody' },
        { label: 'Psicológico', value: 'Psychological' },
        { label: 'Romance', value: 'Romance' },
        // { label: 'Samurai', value: 'Samurai' },
        { label: 'Shoujo-Ai', value: 'Shoujo-Ai' },
        { label: 'Shounen-Ai', value: 'Shounen-Ai' },
        { label: 'Slice of Life', value: 'Slice-of-Life' },
        { label: 'Sobrenatural', value: 'Supernatural' },
        { label: 'Suspense', value: 'Thriller' },
        // { label: 'Tragédia', value: 'Tragedy' },
        { label: 'Vida Escolar', value: 'School' },
        { label: 'Yaoi', value: 'Yaoi' },
        { label: 'Yuri', value: 'Yuri' },
        { label: 'Amizade', value: 'Friendship' }
    ];

    const genresSelectMenu = new StringSelectMenuBuilder()
        .setCustomId(`genresSelectMenu_${uniqueId}`)
        .setPlaceholder('Selecione os gêneros')
        .addOptions(genresOptions)
        .setMaxValues(5);

    const actionRow = new ActionRowBuilder().addComponents(genresSelectMenu);

    return actionRow;
}

function shuffleArray(array) {
    return array.sort(() => Math.random() - 0.5);
}

async function getTopAnimes(rankType) {
    try {
        const seenTitles = new Set();
        const bannedWords = ['delete', 'deleted', 'Season', '2'];
        let filteredAnimes = [];
        let page = 1;

        while (filteredAnimes.length < 10) {
            const response = await axios.get(`https://kitsu.io/api/edge/anime?sort=-${rankType}&page[limit]=20&page[offset]=${(page - 1) * 20}`);
            const allAnimes = response.data.data;

            for (let anime of allAnimes) {
                if (!anime.attributes.titles) {
                    continue;
                }

                const title = anime.attributes.titles.en || anime.attributes.titles.en_jp;
                if (!title) {
                    continue;
                }

                const baseTitle = title.split(' - ')[0];

                if (bannedWords.some(word => title.toLowerCase().includes(word.toLowerCase()))) {
                    continue;
                }

                if (seenTitles.has(baseTitle)) {
                    continue;
                }

                filteredAnimes.push(anime);
                seenTitles.add(baseTitle);

                if (filteredAnimes.length === 10) {
                    break;
                }
            }
            if (allAnimes.length < 20) {
                break;
            }
            page += 1;
        }

        if (filteredAnimes.length < 10) {
            console.warn(`Only found ${filteredAnimes.length} animes`);
        }

        return filteredAnimes;
    } catch (error) {
        console.error(error);
        return null;
    }
}

async function fetchMoreAnimes(userState, genres, sort, page, animesToFetch) {
    const response = await axios.get(`https://kitsu.io/api/edge/anime?filter[genres]=${encodeURIComponent(genres)}&page[limit]=20&page[offset]=${(page - 1) * 10}&sort=${sort}`);
    const additionalAnimes = response.data.data;
    const newAnimes = additionalAnimes.filter(anime => {
        const titles = Object.values(anime.attributes.titles);
        const wordsToFilter = ['Season', 'II', '2', 'undefined'];
        return !userState.shownAnimes.includes(anime.id) &&
            !titles.some(title =>
                title && wordsToFilter.some(word => title.toLowerCase().includes(word.toLowerCase()))
            ) && !animesAdded.has(anime.id);
    });

    newAnimes.forEach(anime => animesAdded.add(anime.id));
    userState.shownAnimes = userState.shownAnimes.concat(newAnimes.map(anime => anime.id));

    const shuffledAnimes = shuffleArray(newAnimes);

    const animesToShow = shuffledAnimes.slice(0, 10 - animesToFetch.length);
    const animesToStore = shuffledAnimes.slice(10 - animesToFetch.length);

    animesToFetch.push(...animesToShow);

    userState.unshownAnimes = (userState.unshownAnimes || []).concat(animesToStore);

    if (animesToFetch.length < 10 && additionalAnimes.length > 0) {
        await fetchMoreAnimes(userState, genres, sort, page + 1, animesToFetch);
    }
    return userStates[userState.userId] = userState;
}

async function handlePage(client, interaction, page, userState, generos) {
    const uniqueId = generateUniqueId(userState.userId, userState.userPages);
    if (!userState.userSortOptions || page === 1) {
        const sortOptions = ['popularityRank', 'ratingRank', '-averageRating'];
        userSortOptions[userId] = sortOptions[Math.floor(Math.random() * sortOptions.length)];
    }
    const sort = userState.userSortOptions;
    const newAnimes = userState.unshownAnimes && userState.unshownAnimes.length > 0 ? userState.unshownAnimes.splice(0, 10) : [];
    if (newAnimes.length < 10) {
        await fetchMoreAnimes(userState, generos, sort, page, newAnimes);
    }
    if (newAnimes && newAnimes.length > 0) {
        let genresList = [];
        let subtypesList = [];
        let nonTranslatedSubtypes = [];
        for (const anime of newAnimes) {
            const genresResponse = await axios.get(`https://kitsu.io/api/edge/anime/${anime.id}/genres`);
            const genres = genresResponse.data.data.map(genre => genre.attributes.name).join(', ');
            genresList.push(genres);
            if (anime.attributes.subtype !== 'OVA' && anime.attributes.subtype !== 'ONA') {
                subtypesList.push(anime.attributes.subtype);
            } else {
                nonTranslatedSubtypes.push(anime.attributes.subtype);
            }
        }

        const translationRequestGenres = {
            parent: `projects/${process.env.GCP_PROJECT_ID}/locations/global`,
            contents: genresList,
            targetLanguageCode: 'pt',
            mimeType: 'text/plain',
        };

        const translationRequestSubtypes = {
            parent: `projects/${process.env.GCP_PROJECT_ID}/locations/global`,
            contents: subtypesList,
            targetLanguageCode: 'pt',
            mimeType: 'text/plain',
        };

        const [translationResponseGenres] = await translator.translateText(translationRequestGenres);
        const [translationResponseSubtypes] = await translator.translateText(translationRequestSubtypes);

        const genresTranslations = translationResponseGenres.translations.map(translation => capitalizeFirstLetter(translation.translatedText));
        let subtypesTranslations = translationResponseSubtypes.translations.map(translation => capitalizeFirstLetter(translation.translatedText));

        subtypesTranslations = subtypesTranslations.concat(nonTranslatedSubtypes);

        let messageContent = '';
        for (const [index, anime] of newAnimes.entries()) {
            const animeAttributes = anime.attributes;
            const tituloArray = [animeAttributes.titles.en, animeAttributes.titles.en_jp].filter(title => title);
            const titulo = animeAttributes.titles.en === animeAttributes.titles.en_jp ? animeAttributes.titles.en : tituloArray.join(' | ');

            const rating = animeAttributes.averageRating ? `${animeAttributes.averageRating} / 100` : 'Avaliação não informada';
            messageContent += `${index + 1}. **${titulo}**\n**Gêneros:** ${genresTranslations[index]}\n**Subtipo:** ${subtypesTranslations[index]}\n**Avaliação:** ${rating}\n\n`;
        }

        const pageNow = page - 1;
        const embed = new EmbedBuilder()
            .setTitle(`Recomendações Bot - Página ${pageNow}`)
            .setDescription(messageContent)
            .setFooter({ text: 'DiscordBot | Gestão' })
            .setColor('#3433d8');
        const button = new ButtonBuilder()
        if (newAnimes.length < 10) {
            button.setLabel('Página Final')
                .setCustomId(`next_${uniqueId}`)
                .setStyle(ButtonStyle.Primary)
                .setDisabled(true);
        } else {
            button.setLabel('Gerar mais')
                .setCustomId(`next_${uniqueId}`)
                .setStyle(ButtonStyle.Primary);
        }

        const actionRow = new ActionRowBuilder()
            .addComponents(button);

        await interaction.editReply({ embeds: [embed], components: [actionRow] });

        const filter = i => {
            return i.customId === `next_${uniqueId}` && i.user.id === userState.userId;
        };

        const collector = interaction.channel.createMessageComponentCollector({ filter, time: 1800000 });
        userState.userPages++;
        const NextuniqueId = generateUniqueId(userState.userId, page);
        const PageNow = userState.userPages - 1;
        collector.on('collect', async i => {
            const generatingEmbed = new EmbedBuilder()
                .setTitle(`Recomendações Bot`)
                .setDescription(`<a:checkbue:1161871695552979024> | Aguarda um pouquinho que estamos gerando suas recomendações.\nGênero(s): ${generos}\nPágina: ${PageNow}`)
                .setFooter({ text: 'DiscordBot | Gestão' })
                .setColor('#3433d8');
            const button = new ButtonBuilder()
                .setLabel('Gerando...')
                .setStyle(ButtonStyle.Primary)
                .setCustomId(`next_${NextuniqueId}`)
                .setDisabled(true);

            const actionRow = new ActionRowBuilder()
                .addComponents(button);
            await i.update({ embeds: [generatingEmbed], components: [actionRow] });
            await handlePage(client, i, userState.userPages, userState, generos);

        });

        collector.on('end', collected => {
            button.setDisabled(true);
            button.setLabel('Indisponível, tente novamente')
            const actionRow = new ActionRowBuilder()
                .addComponents(button);
            interaction.editReply({ components: [actionRow] });
        });
    } else {
        const FinalUniqueId = generateUniqueId(userState.userId, page);
        const ErrorsEmbed = new EmbedBuilder()
            .setTitle(`Recomendações Bot`)
            .setDescription(`<a:checkbue:1161871695552979024> | Ops, Não encontrei nenhuma recomendação para as opções que me enviou. Desculpa..`)
            .setFooter({ text: 'DiscordBot | Gestão' })
            .setColor('#3433d8');
        const button = new ButtonBuilder()
            .setLabel('Indisponível, tente novamente')
            .setStyle(ButtonStyle.Primary)
            .setCustomId(`next_${FinalUniqueId}`)
            .setDisabled(true);
        const ErrorsActionRow = new ActionRowBuilder()
            .addComponents(button);
        await interaction.editReply({ embeds: [ErrorsEmbed], components: [ErrorsActionRow] });
    }
}

module.exports = {
    name: "anime",
    description: "Informações sobre um anime específico",
    type: 1,
    options: [
        {
            name: "view",
            description: "Visualizador de Anime",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "nome",
                    description: "O nome do anime que quer visualizar",
                    type: ApplicationCommandOptionType.String,
                    required: true,
                }
            ],
        },
        {
            name: "recomendar",
            description: "Visualizador de Anime",
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: "top",
            description: "Visualizador de Anime",
            type: ApplicationCommandOptionType.SubcommandGroup,
            options: [
                {
                    name: "popularidade",
                    description: "Lista com o TOP 10 animes mais vistos pelo público",
                    type: ApplicationCommandOptionType.Subcommand,
                },
                {
                    name: "avaliacao",
                    description: "Lista com o TOP 10 animes com maior avaliação",
                    type: ApplicationCommandOptionType.Subcommand,
                }
            ],
        },
    ],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000008000000"
    },
    run: async (client, interaction, config, db) => {
        try {
            const userState = getUserState(interaction.user.id);
            switch (interaction.options.getSubcommand()) {
                case 'view':
                    const nomeAnime = interaction.options.getString('nome');

                    const generatingEmbed = new EmbedBuilder()
                        .setTitle(`Pesquisas Bot`)
                        .setDescription(`<a:checkbue:1161871695552979024> | Aguarda um pouquinho que estamos gerando as informações.\n**Anime:** ${nomeAnime}`)
                        .setFooter({ text: 'DiscordBot | Gestão' })
                        .setColor('#3433d8');
                    await interaction.reply({ embeds: [generatingEmbed] });

                    const response = await axios.get(`https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(nomeAnime)}`);
                    const resultados = response.data.data;
                    if (resultados && resultados.length > 0) {
                        const primeiroAnime = resultados[0];
                        const animeAttributes = primeiroAnime.attributes;
                        const genreResponse = await axios.get(`https://kitsu.io/api/edge/anime/${primeiroAnime.id}/genres`);
                        const genres = genreResponse.data.data.map(genre => genre.attributes.name).join(', ');
                        const dataToTranslate = buildTranslateList(animeAttributes, genres);

                        const translationRequest = {
                            parent: `projects/${process.env.GCP_PROJECT_ID}/locations/global`,
                            contents: dataToTranslate,
                            targetLanguageCode: 'pt',
                            mimeType: 'text/plain',
                        };

                        const [translationResponse] = await translator.translateText(translationRequest);
                        const [translatedSynopsis, translatedStatus, translatedSubtype, translatedGenres, translatedNextRelease] = translationResponse.translations.map(translation => translation.translatedText);

                        const tituloArray = [animeAttributes.titles.en, animeAttributes.titles.en_jp].filter(title => title);
                        const titulo = animeAttributes.titles.en === animeAttributes.titles.en_jp ? animeAttributes.titles.en : tituloArray.join(' | ');
                        const formattedRating = animeAttributes.averageRating ? `${animeAttributes.averageRating}/100` : 'N/A';
                        const embed = new EmbedBuilder()
                            .setTitle(`${titulo}`)
                            .setDescription(
                                `${translatedSynopsis}\n${animeAttributes.nsfw ? 'Este conteúdo contém NSFW.' : ''}`
                            )
                            .setImage(animeAttributes.posterImage ? animeAttributes.posterImage.large : null)
                            .setFooter({ text: 'DiscordBot | Gestão' })
                            .setColor('#3433d8');

                        const subtypeValue = ['ONA', 'OVA'].includes(animeAttributes.subtype) ? animeAttributes.subtype : translatedSubtype;
                        if (subtypeValue) embed.addFields({ name: 'Subtipo', value: subtypeValue, inline: true });
                        if (translatedStatus) embed.addFields({ name: 'Status', value: translatedStatus, inline: true });
                        if (translatedGenres) embed.addFields({ name: 'Gêneros', value: translatedGenres, inline: true });
                        if (translatedNextRelease && translatedNextRelease.toLowerCase() !== 'indefinido' && animeAttributes.status === 'current') {
                            embed.addFields({ name: 'Próximo Lançamento', value: translatedNextRelease, inline: true });
                        }
                        if (formattedRating) embed.addFields({ name: 'Avaliação', value: formattedRating, inline: true });

                        await interaction.editReply({ embeds: [embed] });
                    } else {
                        await interaction.editReply('Nenhum anime encontrado com esse nome.');
                    }
                    break;
                case 'recomendar':
                    const userId = interaction.user.id;
                    const uniqueId = generateUniqueId(userId, 1);
                    const genresActionRow = buildGenresSelectMenu(uniqueId);
                    const InitialEmbed = new EmbedBuilder()
                        .setTitle(`Recomendações Bot`)
                        .setDescription(`<a:checkbue:1161871695552979024> | Selecione os gêneros para as recomendações.`)
                        .setFooter({ text: 'DiscordBot | Gestão' })
                        .setColor('#3433d8');
                    await interaction.reply({ embeds: [InitialEmbed], components: [genresActionRow] });

                    const filter = i => {
                        return i.customId === `genresSelectMenu_${uniqueId}` && i.user.id === interaction.user.id;
                    };

                    const oldCollector = collectors[userId];
                    if (oldCollector) {
                        oldCollector.stop();
                        userState.userPages = 2;
                        userState.userSortOptions = [];
                        userState.shownAnimes = [];
                        userState.userLastGenre = [];
                    }
                    const collector = interaction.channel.createMessageComponentCollector({ filter, time: 1800000 });
                    collectors[userId] = collector;
                    collector.on('collect', async menuInteraction => {
                        const selectedGenres = menuInteraction.values;
                        const userId = menuInteraction.user.id;

                        const generos = selectedGenres.join(',');
                        userState.userPages = 2;
                        userState.userSortOptions = [];
                        userState.shownAnimes = [];
                        userState.userLastGenre = generos;

                        const PageNow = userState.userPages - 1;
                        const FirstUniqueId = generateUniqueId(userId, PageNow);

                        const GeneratingEmbed = new EmbedBuilder()
                            .setTitle(`Recomendações Bot`)
                            .setDescription(`<a:checkbue:1161871695552979024> | Aguarda um pouquinho que estamos gerando suas recomendações.\nGênero(s): ${generos}\nPágina: ${PageNow}`)
                            .setFooter({ text: 'DiscordBot | Gestão' })
                            .setColor('#3433d8');
                        const InitialButton = new ButtonBuilder()
                            .setLabel('Gerando...')
                            .setStyle(ButtonStyle.Primary)
                            .setCustomId(`next_${FirstUniqueId}`)
                            .setDisabled(true);

                        const InitialActionRow = new ActionRowBuilder()
                            .addComponents(InitialButton);
                        await menuInteraction.update({ embeds: [GeneratingEmbed], components: [InitialActionRow] });

                        await handlePage(client, menuInteraction, userState.userPages, userState, generos);
                    });
                    break;
                case 'popularidade':
                    let rankTypePOP = 'popularityRank';
                    let titlePOP = 'TOP 10 Animes Mais Populares';
                    const topAnimesPOP = await getTopAnimes(rankTypePOP);
                    if (topAnimesPOP) {
                        let description = '';
                        topAnimesPOP.forEach((anime, index) => {
                            description += `${index + 1}. **${anime.attributes.titles.en || anime.attributes.titles.en_jp}**\n**Rank de Popularidade:** ${anime.attributes[rankTypePOP]}\n\n`;
                        });
                        const embed = new EmbedBuilder()
                            .setTitle(titlePOP)
                            .setDescription(description)
                            .setFooter({ text: 'DiscordBot | Gestão' })
                            .setColor('#3433d8');
                        await interaction.reply({ embeds: [embed], ephemeral: true });
                    } else {
                        await interaction.reply({ content: 'Não foi possível obter a lista de TOP 10 animes no momento.', ephemeral: true });
                    }
                    break;
                case 'avaliacao':
                    let rankTypeAVA = 'averageRating';
                    let titleAVA = 'TOP 10 Animes Mais Bem Avaliados';
                    const topAnimesAVA = await getTopAnimes(rankTypeAVA);
                    if (topAnimesAVA) {
                        let description = '';
                        topAnimesAVA.forEach((anime, index) => {
                            description += `${index + 1}. **${anime.attributes.titles.en || anime.attributes.titles.en_jp}**\n**Avaliação:** ${anime.attributes[rankTypeAVA]} / 100\n\n`;
                        });
                        const embed = new EmbedBuilder()
                            .setTitle(titleAVA)
                            .setDescription(description)
                            .setFooter({ text: 'DiscordBot | Gestão' })
                            .setColor('#3433d8');
                        await interaction.reply({ embeds: [embed], ephemeral: true });
                    } else {
                        await interaction.reply({ content: 'Não foi possível obter a lista de TOP 10 animes no momento.', ephemeral: true });
                    }
                    break;
                default:
                    interaction.reply('Subcomando não reconhecido!');
                    break;
            }
        } catch (error) {
            console.error(error);
            const ErrorEmbed = new EmbedBuilder()
                .setDescription('**Vix, parece que ocorreu um problema aqui e não vou conseguir gerar o que me pediu**')
                .setFooter({ text: 'DiscordBot | Gestão' })
                .setColor('#3433d8');
            await interaction.editReply({ embeds: [ErrorEmbed] });
        }
    },
};