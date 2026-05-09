const mongoose = require("mongoose");

const CreateServer = new mongoose.Schema({
    guild_id: String,
    currentAnime: String,
    maxEpisode: Number,
    currentEpisode: Number,
    type: String,
    interval: String,
});

module.exports = {
    Server: mongoose.model("Server", CreateServer),
};
