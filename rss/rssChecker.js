const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const { EmbedBuilder } = require('discord.js');
const moment = require('moment');
const { rssLogger, errorLogger } = require('../logger');

const sentPostTitlesPath = path.join(__dirname, 'sentPostTitles.json');

async function checkForNewPosts(client, channelId) {
    let sentPostTitles;
    try {
        sentPostTitles = JSON.parse(fs.readFileSync(sentPostTitlesPath, 'utf8'));
    } catch (error) {
        errorLogger.info(`Error reading sentPostTitles.json: at ${new Date().toISOString()}: ${error.message}\n${error.stack}`);
        sentPostTitles = [];
    }

    try {
        const { data } = await axios.get('https://discordbot.net/lancamentos-rss');
        const $ = cheerio.load(data);
        const posts = $('entry');

        const postArray = [];

        posts.each((index, element) => {
            const post = $(element);
            const title = post.find('title').text().replace(/<!\[CDATA\[(.*?)\]\]>/g, '$1');

            if (!sentPostTitles.includes(title)) {
                const link = post.find('link[rel="alternate"]').attr('href');
                const publishedInfo = post.find('updated').text();
                const formattedDate = moment(publishedInfo).format('__DD/MM/YYYY__ - __HH:mm__');

                postArray.push({
                    title,
                    link,
                    formattedDate
                });

                sentPostTitles.push(title);
            }
        });

        postArray.sort((a, b) => {
            return moment(a.formattedDate, '__DD/MM/YYYY__ - __HH:mm__').isBefore(moment(b.formattedDate, '__DD/MM/YYYY__ - __HH:mm__')) ? -1 : 1;
        });

        postArray.forEach(post => {
            const embed = new EmbedBuilder()
                .setTitle(`<:lancamentodofoguete:1164744783726653480>  |  **__Lançamentos__**`)
                .setDescription(`<:anuncio:1164743241950826576>  » **${post.title}**\n<:anuncio:1164743241950826576>  » [Clique Aqui para Assistir](${post.link})\n\n${post.formattedDate}`)
                .setFooter({ text: 'DiscordBot | Gestão' })
                .setColor('#3433d8');

            const channel = client.channels.cache.get(channelId);
            channel.send({
                content: `||<@&1103136511613993041>||`,
                embeds: [embed]
            });

            rssLogger.info(`Anime Posted: ${post.title}`);
        });

        fs.writeFileSync(sentPostTitlesPath, JSON.stringify(sentPostTitles), 'utf8');
    } catch (error) {
        errorLogger.info(`Error in checkForNewPosts at ${new Date().toISOString()}: ${error.message}\n${error.stack}`);
    }
}

module.exports = checkForNewPosts;
