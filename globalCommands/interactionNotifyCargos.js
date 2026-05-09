module.exports = (client) => {
    client.on('interactionCreate', async interaction => {
        if (!interaction.isStringSelectMenu() || interaction.customId !== 'cargos') return;

        try {
            await interaction.deferUpdate();
            const member = interaction.member;
            let role = interaction.guild.roles.cache.find(r => r.id === interaction.values[0]);
            if (!role) {
                return interaction.followUp({ content: 'Esse cargo não existe!', ephemeral: true });
            }
            if (member.roles.cache.has(role.id)) {
                return interaction.followUp({ content: 'Você já possui esse cargo!', ephemeral: true });
            }
            member.roles.add(role);
            interaction.followUp({ content: 'cargo adicionado!', ephemeral: true });
        } catch (error) {
            console.error('Erro ao processar a interação:', error);
        }
    });
}