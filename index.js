const { Client, Partials, Collection, GatewayIntentBits, DiscordAPIError, EmbedBuilder } = require('discord.js');
const mongoose = require('mongoose');
const config = require('./config/config');
const colors = require("colors");
const { commandsLogger, botStatusLogger, errorLogger } = require('./logger');
const { Server } = require('./Schemas/server.js');
const fs = require('fs');
const checkForNewPosts = require('./rss/rssChecker');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.User,
    Partials.GuildMember,
    Partials.Reaction
  ],
});

require('http').createServer((req, res) => res.end('Ready.')).listen(3000);

const AuthenticationToken = process.env.TOKEN || config.Client.TOKEN;
if (!AuthenticationToken) {
  console.log("[CRASH] Falha na Autenticação do TOKEN.");
  errorLogger.info("[CRASH] Falha na Autenticação do TOKEN.");
  return process.exit();
};

client.prefix_commands = new Collection();
client.slash_commands = new Collection();
client.user_commands = new Collection();
client.message_commands = new Collection();
client.modals = new Collection();
client.events = new Collection();

module.exports = client;

["application_commands", "events", "mongodb", "loadCreate"].forEach((file) => {
  require(`./handlers/${file}`)(client, config);
});

const animes = [
  { name: "Mushoku Tensei", maxEpisodes: 11, interval: 1 * 60 * 1000, type: "episode" },
  { name: "Naruto Shippuden", maxEpisodes: 700, interval: 1 * 60 * 1000, type: "episode" },
  { name: "Tenki No Ko", maxEpisodes: 1, interval: 1 * 60 * 60 * 1000 + 52 * 60 * 1000, type: "movie" },
  { name: "Kimi no Na wa", maxEpisodes: 1, interval: 1 * 60 * 60 * 1000 + 46 * 60 * 1000, type: "movie" },
  { name: "Jujutsu Kaisen", maxEpisodes: 24, interval: 24 * 60 * 1000, type: "episode" },
  { name: "Fairy Tail", maxEpisodes: 328, interval: 24 * 60 * 1000, type: "episode" },
  { name: "Gintama", maxEpisodes: 367, interval: 24 * 60 * 1000, type: "episode" },
];

let currentAnime = 0;
let episode = 1;
let intervalHandle;

function updateEpisode() {
  if (intervalHandle) {
    clearInterval(intervalHandle);
  }

  intervalHandle = setInterval(async () => {
    if (episode > animes[currentAnime].maxEpisodes) {
      currentAnime++;
      episode = 1;

      if (currentAnime >= animes.length) {
        currentAnime = 0;
      }

      const server = await Server.findOne({ guild_id: "1100478662555467796" });
      if (server) {
        server.currentAnime = animes[currentAnime].name;
        server.maxEpisode = animes[currentAnime].maxEpisodes;
        server.currentEpisode = episode;
        server.type = animes[currentAnime].type;
        server.interval = animes[currentAnime].interval.toString();
        await server.save();
      }

      const currentType = animes[currentAnime].type;
      const displayText = currentType === 'episode' ? `EP ${episode}` : 'Filme';
      client.user.setPresence({
        activities: [{
          name: `${animes[currentAnime].name} ${displayText}`,
          type: 3
        }],
        status: 'DiscordBot'
      });
      botStatusLogger.info("Status Presence - Bot changed: " + JSON.stringify(server, null, 2));
      updateEpisode();
      return;
    }

    const currentType = animes[currentAnime].type;
    const displayText = currentType === 'episode' ? `EP ${episode}` : 'Filme';

    client.user.setPresence({
      activities: [{
        name: `${animes[currentAnime].name} ${displayText}`,
        type: 3
      }],
      status: 'DiscordBot'
    });

    const server = await Server.findOne({ guild_id: "1100478662555467796" });
    if (server) {
      server.currentAnime = animes[currentAnime].name;
      server.currentEpisode = episode;
      server.type = animes[currentAnime].type;
      server.interval = animes[currentAnime].interval.toString();
      await server.save();
    }

    episode++;
  }, animes[currentAnime].interval);
}

async function inicializarEstadoDoAnime() {
  let server = await Server.findOne({ guild_id: "1100478662555467796" });
  if (server) {
    currentAnime = animes.findIndex(anime => anime.name === server.currentAnime);
    episode = server.currentEpisode;
  } else {
    server = new Server({
      guild_id: "1100478662555467796",
      currentAnime: animes[currentAnime].name,
      maxEpisode: animes[currentAnime].maxEpisodes,
      currentEpisode: episode,
      type: animes[currentAnime].type,
      interval: animes[currentAnime].interval.toString()
    });
    await server.save();
  }
  const currentType = animes[currentAnime].type;
  const displayText = currentType === 'episode' ? `EP ${episode}` : 'Filme';
  client.user.setPresence({
    activities: [{
      name: `${animes[currentAnime].name} ${displayText}`,
      type: 3
    }],
    status: 'DiscordBot'
  });
  updateEpisode();
}

client.once('ready', () => {
  inicializarEstadoDoAnime();
  const channelId = '1164725988245110844';
  checkForNewPosts(client, channelId);
  setInterval(() => checkForNewPosts(client, channelId), 5 * 60 * 1000);
  const eventFiles = fs.readdirSync('./GlobalCommands').filter(file => file.endsWith('.js'));
  for (const file of eventFiles) {
    const event = require(`./GlobalCommands/${file}`);
    event(client);
  }
});
client.login(AuthenticationToken)
  .catch((err) => {
    console.log("[CRASH] " + err);
    errorLogger.info("[CRASH] " + err)
    return process.exit();
  });

client.on('interactionCreate', async interaction => {
  try {
    if (interaction.isCommand()) {
      let subCommand = "N/A";
      try {
        subCommand = interaction.options.getSubcommand();
      } catch (error) {
      }

      let logMessage;
      if (subCommand === "N/A") {
        logMessage = `Comando: ${interaction.commandName}, Executado por: ${interaction.user.tag} com ID: ${interaction.user.id}`;
      } else {
        logMessage = `Comando: ${interaction.commandName}, Subcomando: ${subCommand}, Executado por: ${interaction.user.tag} com ID: ${interaction.user.id}`;
      }

      commandsLogger.info(logMessage);
    }
  } catch (error) {
    const InteractionErrorBuilder = new EmbedBuilder()
      .setTitle('Comunicação Bot')
      .setDescription('Ops.. Parece que a interação não existe mais, tente novamente.')
      .setFooter({ text: 'DiscordBot | Gestão' })
      .setColor('#3433d8');
    await interaction.followUp({
      ephemeral: true,
      embeds: [InteractionErrorBuilder]
    });
  }
});

process.on('unhandledRejection', async (err, promise) => {
  if (err instanceof DiscordAPIError) {
    switch (err.code) {
      case 50027:
        // ignore invalid webhook token
        break;
      default:
        errorLogger.info(`Unhandled Discord API Error: ${err.message}\n${err.stack}`);
        console.error(`[ANTI-CRASH] Discord API Error: ${err}`.red);
        console.error(promise);
        break;
    }
  } else {
    errorLogger.error(`Unhandled Rejection: ${err.message}\n${err.stack}`);
    console.error(`[ANTI-CRASH] Reject: ${err}`.red);
    console.error(promise);
  }
});