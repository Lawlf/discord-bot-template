const { ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, DiscordAPIError } = require("discord.js");

module.exports = {
    name: "wiki",
    description: "Wiki das regras",
    type: 1,
    options: [],
    permissions: {
        DEFAULT_MEMBER_PERMISSIONS: "0x0000000000000002" // value kick_members
    },
    run: async (client, interaction, config, db) => {
        let userPageData = {};
        userPageData[interaction.user.id] = { currentPageIndex: 0, interaction: interaction };
        // Textos
        const wiki = new EmbedBuilder()
            .setTitle('**__📖┃WikiRegras__**')
            .setDescription('📬 Olá Staff! Aqui você encontrará a **wikipedia** das regras e sistemas do nosso servidor. Explicaremos tudo desde as punições, sistemas, score/rate.')
            .setColor('#3433d8')

        const warns = new EmbedBuilder()
            .setTitle('**__📖┃Avisos Importantes__**')
            .setDescription('⚠️ Devemos sempre nos lembrarmos de punir com consciência e ser igualitário para todos.\n\n⚠️ Lembrando que é essencial antes de aplicar qualquer punição a um membro, devemos sempre avisa-lo verbalmente, seja no chat em que o ocorrido aconteceu ou no privado do mesmo. Isso ajuda a evitar conflitos e garante que os membros tenham a oportunidade de entender as regras. A comunicação clara e efetiva é fundamental para manter um ambiente saudável e harmonioso no servidor.')
            .setColor('#3433d8')
        const regrasgrau1 = new EmbedBuilder()
            .setDescription('**📝Grau 1:**\n\n❗ ➙ __Spam e Spam soundboard:__ Spam é o ato de enviar mensagens repetitivas irrelevantes para atrapalhar a conversa alheia do chat. Spam soundboard é um tipo específico de spam que envolve o uso de sons ou ruídos repetitivos e irritantes.\n\n❗ ➙ __Divulgação de servidores:__ Somente staffs responsáveis podem divulgar servidores por meios de parceria. Caso veja alguma divulgação não permitida exclua imediatamente. \n\n❗ ➙ __Spoilers:__ Spoiler é o ato de revelar informações importantes ou surpresas em uma obra de entretenimento, como um livro, filme ou série de TV.\n\n❗ ➙ __Copy:__ O ato de copiar algum texto e postar no chat em prol de receber xp para benefício próprio na comunidade.\n\n')
            .setColor('#3433d8')

        const regrasgrau2 = new EmbedBuilder()
            .setDescription('**📝Grau 2:**\n\n❗ ➙ __Divulgação de dados pessoais:__ Enquadra-se a divulgação de dados pessoais de outros usuários da comunidade, incluindo, mas não se limitando a: nome completo, endereço residencial, número de telefone, e-mail, redes sociais, informações financeiras ou quaisquer outras informações privadas.\n\n❗ ➙ __Links maliciosos:__ Qualquer tipo de link malicioso deve ser apagado imediatamente, após isso notificar o usuário. (Links serão permitidos somente no canal **#midias**) Contudo, o staff deve-se certificar-se que o link é seguro ou não.')
            .setColor('#3433d8')

        const regrasgrau3 = new EmbedBuilder()
            .setDescription('**📝Grau 3:**\n\n❗ ➙ __Assédio:__ Enquadra-se qualquer comportamento que seja hostil, intimidatório, ofensivo, discriminatório, humilhante ou prejudicial para qualquer membro da comunidade, independentemente de sua raça, etnia, gênero, orientação sexual, religião, idade ou qualquer outra característica pessoal.\n\n♻️ Ex: Caso usuário enviasse mensagens repetidas e indesejadas para outro membro da comunidade, mesmo depois de ser solicitado a parar. Isso pode incluir comentários de cunho sexual, ofensas pessoais ou ameaças.\n\n❗ ➙ __Comportamento Tóxico:__ Enquadra-se qualquer comportamento que seja prejudicial, negativo, abusivo ou que crie um ambiente desrespeitoso para outros membros da comunidade. Fazer comentários negativos, depreciativos ou ofensivos em relação a outros membros da comunidade. Isso inclui xingamentos, insultos, difamações ou qualquer forma de linguagem agressiva ou humilhante. Criar conflitos ou instigar brigas dentro da comunidade. Isso inclui comportamentos provocativos, agressivos ou que possam gerar tensão ou discórdia entre os membros. Não é permitido enviar mensagens privadas ofensivas, ameaçadoras ou que possam ser consideradas invasivas ou desrespeitosas em relação a outros membros da comunidade.\n\n♻️ Ex: Comentários constantes e negativos feitos por um usuário em publicações de outros membros da comunidade, incluindo críticas destrutivas, insultos pessoais ou ridicularização pública.\n\n❗ ➙ __Preconceito:__  Enquadra-se comentários preconceituosos, discriminatórios ou que possam ofender qualquer grupo de pessoas com base em raça, etnia, gênero, orientação sexual, religião ou qualquer outra característica pessoal.')
            .setColor('#3433d8')

        const regrasgrau4 = new EmbedBuilder()
            .setDescription('**📝Grau 4:**\n\n❗ ➙ __NSFW+:__ Conteúdo NSFW+ (Not Safe For Work - Para maiores de 18 anos) não é permitido em nossa comunidade. Isso inclui qualquer conteúdo que seja sexualmente sugestivo, violento, grotesco, chocante, perturbador ou ofensivo. Conteúdo gore ou qualquer forma de conteúdo que possa ser desconfortável ou ofensivo para outros membros da comunidade. Fazer comentários ou piadas que contenham conteúdo NSFW+ em relação a outros membros da comunidade.  Isso inclui qualquer forma de linguagem vulgar, sugestiva, violenta, chocante ou que possa ser considerada inapropriada ou desrespeitosa.\n\n♻️ Ex: Se um usuário compartilhasse imagens gore ou conteúdo peturbador em nossa comunidade que proíbe esse tipo de material.\n\n❗ ➙ __Publicação com conteúdo falso ou enganoso:__ Enquadra-se publicar conteúdo falso ou enganoso em nossa comunidade. Isso inclui qualquer forma de informação ou notícia que seja intencionalmente falsa, enganosa ou que possa induzir outras pessoas a acreditar em informações incorretas. Publicar informações que possam ser consideradas difamatórias, injuriosas, ou que possam prejudicar a reputação de outras pessoas ou empresas. Isso inclui qualquer forma de acusação sem evidências, informações incorretas ou boatos que possam prejudicar a reputação ou privacidade de outras pessoas.\n\n♻️ Ex:  Se um usuário postar alguma "fakenews" por exemplo: O caso do Rakeny que foi preso.')
            .setColor('#3433d8')

        const regrasgrau5 = new EmbedBuilder()
            .setDescription('**📝Grau 5:**\n\n❗ ➙ __Comportamento ilegal:__ Enquadra-se em nossa comunidade a discussão, promoção ou apoio a qualquer atividade ilegal ou criminosa. Isso inclui, mas não se limita a: tráfico de drogas, venda de armas, pornografia infantil, fraude financeira, entre outros crimes. Qualquer forma de incitação ou apologia a comportamentos ilegais ou criminosos será considerada inaceitável.\n\n♻️ Ex: Se um usuário postasse conteúdo relacionado a atividades criminosas, como compartilhar informações sobre como cometer um crime, oferecer produtos ou serviços ilegais ou promover atividades ilegais. Isso pode violar a lei e colocar outras pessoas em risco, além de prejudicar a integridade e a reputação da comunidade.\n\n❗ ➙ __Excesso de punição:__ Se um usuário receber três punições de até grau 4, ele receberá uma punição de grau 5 e, se continuar violando as regras, será banido permanentemente.')
            .setColor('#3433d8')
            .setFooter({ text: 'DiscordBot | Moderação' })


        const embedsArray = [regrasgrau1, regrasgrau2, regrasgrau3, regrasgrau4, regrasgrau5];
        function updateInteraction(userId) {
            const userInteraction = userPageData[userId].interaction;
            const currentPageIndex = userPageData[userId].currentPageIndex;
            const currentPage = embedsArray[currentPageIndex];
            nextButton.setDisabled(currentPageIndex >= embedsArray.length - 1);
            previousButton.setDisabled(currentPageIndex <= 0);
            const row = new ActionRowBuilder()
                .addComponents(previousButton, nextButton, filterButton, resetButton);
            return userInteraction.editReply({ embeds: [wiki, currentPage, warns], components: [row] });
        }

        const previousButton = new ButtonBuilder()
            .setCustomId('previous')
            .setLabel('Anterior')
            .setStyle(ButtonStyle.Primary)
            .setDisabled();

        const nextButton = new ButtonBuilder()
            .setCustomId('next')
            .setLabel('Próxima')
            .setStyle(ButtonStyle.Primary);

        const filterButton = new ButtonBuilder()
            .setCustomId('filter')
            .setLabel('Filtrar')
            .setStyle(ButtonStyle.Secondary);

        const resetButton = new ButtonBuilder()
            .setCustomId('reset')
            .setLabel('Resetar')
            .setStyle(ButtonStyle.Danger);

        const row = new ActionRowBuilder()
            .addComponents(previousButton, nextButton, filterButton, resetButton);

        await interaction.reply({ embeds: [wiki, embedsArray[userPageData[interaction.user.id].currentPageIndex], warns], components: [row], ephemeral: true });

        const buttonFilter = i => {
            i.deferUpdate();
            return i.customId === 'previous' || i.customId === 'next' || i.customId === 'filter' || i.customId === 'reset';
        };

        const collector = interaction.channel.createMessageComponentCollector({ filter: buttonFilter, time: 600000 });

        collector.on('collect', async i => {
            if (!userPageData[i.user.id]) {
                userPageData[i.user.id] = { currentPageIndex: 0, interaction: i };
            }
            if (i.customId === 'filter') {
                await interaction.followUp({ content: 'Digite o filtro ou o número da página:', ephemeral: true });
                const responseFilter = await interaction.channel.awaitMessages({
                    max: 1,
                    time: 180000,
                    filter: response => response.author.id === interaction.user.id
                });
                if (responseFilter.size > 0) {
                    const message = responseFilter.first();
                    const responseContent = message.content.toLowerCase();
                    await message.delete();

                    if (!isNaN(responseContent)) {
                        const pageIndex = parseInt(responseContent) - 1;
                        if (pageIndex >= 0 && pageIndex < embedsArray.length) {
                            userPageData[i.user.id].currentPageIndex = pageIndex;
                        } else {
                            await interaction.followUp({ content: 'Número de página inválido.', ephemeral: true });
                            return;
                        }
                    } else {
                        const filteredIndex = embedsArray.findIndex(embed =>
                            embed && embed.data && embed.data.description && embed.data.description.toLowerCase().includes(responseContent)
                        );
                        if (filteredIndex >= 0) {
                            userPageData[i.user.id].currentPageIndex = filteredIndex;
                        } else {
                            await interaction.followUp({ content: 'Nenhuma correspondência encontrada para o filtro fornecido.', ephemeral: true });
                            return;
                        }
                    }
                    await updateInteraction(i.user.id);
                } else {
                    await interaction.followUp({ content: 'Nenhuma resposta recebida.', ephemeral: true });
                }
            } else if (i.customId === 'reset') {
                userPageData[i.user.id].currentPageIndex = 0;
                await updateInteraction(i.user.id);
            } else if (i.customId === 'previous') {
                userPageData[i.user.id].currentPageIndex = Math.max(userPageData[i.user.id].currentPageIndex - 1, 0);
                await updateInteraction(i.user.id);
            } else if (i.customId === 'next') {
                userPageData[i.user.id].currentPageIndex = Math.min(userPageData[i.user.id].currentPageIndex + 1, embedsArray.length - 1);
                await updateInteraction(i.user.id);
            }
        });
    },
};