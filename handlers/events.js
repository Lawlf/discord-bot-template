const fs = require("fs");
const colors = require("colors");

module.exports = (client) => {
  console.log("0------------------| Manipulador de Eventos:".blue);
  
  fs.readdirSync('./events/').forEach(dir => {
		const events = fs.readdirSync(`./events/${dir}`).filter(file => file.endsWith('.js'));
		for (let file of events) {
      
			let pull = require(`../events/${dir}/${file}`);
			if (pull.name) {
				client.events.set(pull.name, pull);
				console.log(`[HANDLER - EVENTS] Carregou arquivo: ${pull.name}`.brightGreen)
			} else {
				console.log(`[HANDLER - EVENTS] Não foi possível carregar o arquivo ${file}. nome ou pseudônimos ausentes.`.red)
				continue;
			}
      
		}
	});
}
