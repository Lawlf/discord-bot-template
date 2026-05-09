require('dotenv').config();

module.exports = {

  Prefix: process.env.BOT_PREFIX || "!",

  Users: {
    OWNERS: (process.env.BOT_OWNERS || "").split(",").filter(Boolean),
  },

  Handlers: {
    MONGO: process.env.MONGO_URI,
  },

  Client: {
    TOKEN: process.env.DISCORD_TOKEN,
    ID: process.env.DISCORD_CLIENT_ID,
  },

  GOOGLE_APPLICATION_CREDENTIALS: process.env.GOOGLE_APPLICATION_CREDENTIALS,
};
