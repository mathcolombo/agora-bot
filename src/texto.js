// Limpeza de textos vindos do Discord, para virarem imagem.

const EMOJI_DO_SERVIDOR = /<a?:\w+:\d+>/g;
const EMOJI = /\p{RGI_Emoji}/gv;
// Sobras que não formam um emoji completo (um coração sem o seletor de variação,
// por exemplo). ©, ® e ™ contam como pictogramas, mas são texto comum.
const SOBRAS = /(?![©®™])\p{Extended_Pictographic}|[\p{Emoji_Modifier}\p{Regional_Indicator}‍️⃣]/gu;
const MENCAO = /<@!?(\d+)>/g;

export function removerEmojis(texto) {
  return texto
    .replace(EMOJI_DO_SERVIDOR, '')
    .replace(EMOJI, '')
    .replace(SOBRAS, '')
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
    return removerEmojis(membro.displayName) || membro.user.username;
  } catch {
    return 'alguém'; // Saiu do servidor ou o id não existe.
  }
}
