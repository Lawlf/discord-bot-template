# Discord Bot Template

Generic Discord bot written in JavaScript using [discord.js v14](https://discord.js.org/).
Originally built in **2023** for a personal Discord community; published here as a public template after being scrubbed of identifying data.

> **Status:** archived / reference. The code is provided as-is and was last actively maintained in late 2023. Some hardcoded Discord snowflake IDs (channels, roles, guild) remain throughout the codebase as they were in the original community; replace them with your own before running.

## Features

- **Slash commands**
  - `Admin/` - role panels, color roles, server logs, rules, verification
  - `AutoRoleMod/` - ban / unban / mute / unmute, moderation reports, command list, wiki
  - `Economy/` - wallet (`carteira`)
  - `Members/` - anime info & recommendations, clan system, user profile
- **Anime episode tracker** - rotates through a list of anime in `index.js`, updates the bot presence as it "watches" episodes
- **RSS notifications** - polls an anime release RSS feed every 5 minutes and posts new entries to a configured channel (`rss/rssChecker.js`)
- **Verification flow** - reaction-based member verification
- **Reaction roles** - color and notification role pickers
- **MongoDB persistence** - schemas for members, servers, clans, blacklist (`Schemas/`)
- **Google Cloud Translate** - used by the anime command for localized text
- **Winston logger** - file-based logs for commands, status, errors

## Tech Stack

- Node.js + discord.js 14
- MongoDB (via Mongoose)
- Google Cloud Translate
- Winston, Axios, Cheerio, Moment, Mathjs

## Project Structure

```
.
├── Schemas/                 # Mongoose models (member, server, clan, blacklist)
├── commands/slash/          # Slash command handlers
│   ├── Admin/
│   ├── AutoRoleMod/
│   ├── Economy/
│   └── Members/
├── events/                  # Client + Guild event handlers
├── globalCommands/          # Reaction-role / verification interactions
├── handlers/                # Loaders (commands, events, mongo, prefix)
├── rss/                     # RSS feed checker
├── templates/               # Boilerplate command/modal templates
├── config/
│   └── config.js            # Reads config from env vars
├── .env.example
├── index.js                 # Bot entry point
├── logger.js                # Winston setup
├── database.js              # Mongo helper
├── package.json
└── squarecloud.app          # SquareCloud deployment manifest
```

## Setup

1. **Clone and install**
   ```bash
   git clone https://github.com/Lawlf/discord-bot-template.git
   cd discord-bot-template
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Fill in `.env`:
   - `DISCORD_TOKEN` - bot token from the [Discord Developer Portal](https://discord.com/developers/applications)
   - `DISCORD_CLIENT_ID` - application ID
   - `BOT_OWNERS` - comma-separated Discord user IDs of bot owners
   - `BOT_PREFIX` - text-command prefix (default `!`)
   - `MONGO_URI` - MongoDB connection string
   - `GOOGLE_APPLICATION_CREDENTIALS` - path to a Google Cloud service account JSON (for Translate API). See [Google Cloud docs](https://cloud.google.com/docs/authentication/getting-started)

3. **Run**
   ```bash
   npm start
   ```
   The bot also opens a tiny HTTP server on port `3000` for uptime probes.

## Hardcoded IDs to replace

The original code contains literal Discord snowflakes for the source guild. Search and replace before running in your own server:

- Guild ID, owner ID, RSS announcement channel ID - in `index.js`, `rss/rssChecker.js`
- Role IDs and emoji IDs - in `commands/slash/Admin/*.js`, `commands/slash/Members/clan.js`

A future cleanup could lift these into env vars or a JSON config.

## License

ISC
