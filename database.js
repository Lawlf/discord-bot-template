const Member = require("./models/member");

async function CreateAndUpdate(guildId, userId) {
    let user = await Member.findOne({ guild_id: guildId, user_id: userId });
    if (!user) {
        user = new Member({ guild_id: guildId, user_id: userId });
        await user.save();
    }
    return user;
}

module.exports = { CreateAndUpdate };
