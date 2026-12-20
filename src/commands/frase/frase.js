import { AttachmentBuilder, InteractionContextType, MessageFlags, SlashCommandBuilder } from 'discord.js';
import { gerarImagem } from '../../imagem/gerador.js';
import { buscarNomes, escolherPensador } from '../../pensadores.js';
import { limparTexto, trocarMencoes } from '../../texto.js';

export const data = new SlashCommandBuilder()
  .setName('frase')
  .setDescription('Transforma um texto em citação de um grande pensador')
  .setContexts(InteractionContextType.Guild)
  .addStringOption((opcao) =>
    opcao.setName('texto').setDescription('A frase').setMaxLength(280).setRequired(true),
  )
  .addStringOption((opcao) =>
    opcao
      .setName('autor')
      .setDescription('Quem disse isso (vazio: sorteia um pensador)')
      .setMaxLength(80)
      .setAutocomplete(true),
  );

export async function autocomplete(interaction) {
  const nomes = buscarNomes(interaction.options.getFocused()).slice(0, 25);
  await interaction.respond(nomes.map((nome) => ({ name: nome, value: nome })));
}

export async function execute(interaction) {
  const texto = limparTexto(interaction.options.getString('texto'));
  const autor = limparTexto(interaction.options.getString('autor') ?? '');

  if (!texto) {
    await interaction.reply({
      content: 'Preciso de algum texto para fazer a frase. Emojis do servidor ainda não aparecem na imagem.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.deferReply();

  const imagem = await gerarImagem({
    texto: await trocarMencoes(texto, interaction.guild),
    ...escolherPensador(await trocarMencoes(autor, interaction.guild)),
  });
  await interaction.editReply({ files: [new AttachmentBuilder(imagem, { name: 'frase.png' })] });
}
