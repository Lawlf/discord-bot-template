module.exports = (client) => {
    client.on('interactionCreate', async interaction => {
        if (!interaction.isButton() || interaction.customId !== 'verificar') return;

        try {
            await interaction.deferUpdate();

            const member = interaction.member;
            const role = member.guild.roles.cache.find(r => r.id === "1103136511613993041");

            if (member.roles.cache.has(role.id)) {
                return interaction.followUp({ content: 'Você já possui o cargo de verificado!', ephemeral: true });
            }

            await member.roles.add(role);
            await interaction.followUp({ content: 'Cargo de verificado adicionado!', ephemeral: true });
        } catch (error) {
            console.error('Erro ao processar a interação:', error);
        }
    });
}