const mongoose = require("mongoose");
const config = require("../config/config.js");
mongoose.set('strictQuery', true);
module.exports = async (client) => {
    console.log('[DATABASE] Conectando MongoDB...');

    const mongoURI = process.env.MONGO || config.Handlers.MONGO;

    if (!mongoURI) {
        console.warn("[WARN] Não foi fornecida uma URI/URL do MongoDB!");
        return;
    }

    try {
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            keepAlive: true,
        });
        if (mongoose.connect) {
            console.log('[DATABASE] Conectado ao MongoDB!');
        }
    } catch (err) {
        console.error("[ERROR] Erro ao conectar ao MongoDB:", err);
    }
};
