const mongoose = require("mongoose");

const PunishmentSchema = new mongoose.Schema({
    staff_name: String,
    staff_id: Number,
    reason: String,
    timestamp: Date,
    infraction_rate: Number,
    action: String 
});
const CreateMember = new mongoose.Schema({
    guild_id: String,
    user_id: String,
    work_cooldown_time: Number,
    work_cooldown: Number,
    work_multiple: Number,
    money: Number,
    bank: Number,
    score: Number,
    infraction_rate: Number,
    punishments: [PunishmentSchema],
    clan_tag: String,
    rank: String,
});

module.exports = mongoose.model("Member", CreateMember);