// Limpeza de textos vindos do Discord, para virarem imagem.

// Emojis comuns ficam: o gerador os desenha com a fonte de emoji. Os do servidor
// são imagens do Discord, que a fonte não tem, e por isso saem.
const EMOJI_DO_SERVIDOR = /<a?:\w+:\d+>/g;
const MENCAO = /<@!?(\d+)>/g;

/** Tira os emojis do servidor e arruma os espaços que sobram. */
export function limparTexto(texto) {
  return texto
    .replace(EMOJI_DO_SERVIDOR, '')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ +([,.!?;:])/g, '$1')
    .trim();
}

/** Troca cada <@id> pelo nome da pessoa no servidor. */
export async function trocarMencoes(texto, guild) {
  const ids = new Set([...texto.matchAll(MENCAO)].map(([, id]) => id));
  const nomes = new Map(
    await Promise.all([...ids].map(async (id) => [id, await buscarNome(guild, id)])),
  );
  return texto.replace(MENCAO, (_, id) => nomes.get(id));
}

async function buscarNome(guild, id) {
  try {
    const membro = await guild.members.fetch(id);
    return limparTexto(membro.displayName) || membro.user.username;
  } catch {
    return 'alguém'; // Saiu do servidor ou o id não existe.
  }
}
