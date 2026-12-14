import { readdir } from 'node:fs/promises';

const PASTA = new URL('./commands/', import.meta.url);

/**
 * Importa todos os src/commands/<feature>/<comando>.js. Cada arquivo exporta:
 * - data: SlashCommandBuilder ou ContextMenuCommandBuilder
 * - execute(interaction)
 * - autocomplete(interaction), opcional
 * @returns {Promise<Map<string, object>>} Comandos pelo nome.
 */
export async function carregarComandos() {
  const comandos = new Map();

  for (const feature of await readdir(PASTA, { withFileTypes: true })) {
    if (!feature.isDirectory()) continue;
    const pastaFeature = new URL(`${feature.name}/`, PASTA);

    for (const arquivo of await readdir(pastaFeature)) {
      if (!arquivo.endsWith('.js')) continue;
      const comando = await import(new URL(arquivo, pastaFeature));
      const origem = `src/commands/${feature.name}/${arquivo}`;

      if (!comando.data || !comando.execute) {
        throw new Error(`${origem} precisa exportar "data" e "execute"`);
      }
      if (comandos.has(comando.data.name)) {
        throw new Error(`${origem} repete o nome de comando "${comando.data.name}"`);
      }
      comandos.set(comando.data.name, comando);
    }
  }
  return comandos;
}
