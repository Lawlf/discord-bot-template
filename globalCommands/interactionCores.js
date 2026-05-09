module.exports = (client) => {
    client.on('interactionCreate', async interaction => {
        if (!interaction.isStringSelectMenu() || interaction.customId !== 'cores') return;

        try {
            await interaction.deferUpdate();
            const member = interaction.member;
            if (interaction.values[0] === "remove") {
                const colorRoleIds = [
                    "1001884775386202123", "1001884954432647228", "1059533954329354311",
                    "1001884417507201034", "1045718948982833175", "1008499442510471259",
                    "1001885043750342686", "1101298733020348447", "1100800571314798652",
                    "1101336800468934656", "1008499958221115492", "1001884673301037087",
                    "1008499840369569793", "1059542984418394212", "1008499744626184263",
                    "1001884843568812172", "1008499095712833688", "1008499304396242954"
                ];
                const removePromises = [];
                colorRoleIds.forEach(roleId => {
                    if (member.roles.cache.has(roleId)) {
                        removePromises.push(member.roles.remove(roleId));
                    }
                });
                try {
                    await Promise.all(removePromises);
                    interaction.followUp({ content: 'Todas as cores removidas!', ephemeral: true });
                } catch (error) {
                    console.error('Erro ao remover cargos:', error);
                    interaction.followUp({ content: 'Ocorreu um erro ao remover as cores.', ephemeral: true });
                }
            } else {
                let role = interaction.guild.roles.cache.find(r => r.id === interaction.values[0]);
                if (!role) {
                    return interaction.followUp({ content: 'Essa cor não existe!', ephemeral: true });
                }
                if (member.roles.cache.has(role.id)) {
                    return interaction.followUp({ content: 'Você já possui essa cor!', ephemeral: true });
                }
                member.roles.add(role);
                interaction.followUp({ content: 'Cor adicionada!', ephemeral: true });
            }
        } catch (error) {
            console.error('Erro ao processar a interação:', error);
        }
    });
};