const mongoose = require("mongoose");

const CreateBlacklist = new mongoose.Schema({
    guild_id: String,
    user_id: String,
    staff_id: String,
    reason: String,
    timestamp: Date,
});

module.exports = mongoose.model("Blacklist", CreateBlacklist);
