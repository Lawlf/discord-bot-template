const { Client } = require("discord.js");
const Member = require("../Schemas/member");
const config = require("../config/default");
  
  /**
   *
   * @param {Client} client
   */
module.exports = async (client) => {

    client.CreateAndUpdate = async function (guild_id, mention_id) {
        const newuser = await Member.findOne({ guild_id: guild_id, user_id: mention_id });
        if (!newuser) {
            const newDatabase = await new Member({
                guild_id: guild_id,
                user_id: mention_id,
                work_cooldown: 0,
                work_cooldown_time: config.general.work_cooldown_time,
                work_multiple: config.general.work_multiple,
                money: config.general.start_money,
                bank: 0,
                score: 1000,
                infraction_rate: 0,
                punishments: [],
                clan_tag: "",
                rank: "Membro",
            });
            await newDatabase.save();
        }
    }
}