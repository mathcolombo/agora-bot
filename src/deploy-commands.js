// Registra os comandos só no servidor GUILD_ID, onde aparecem na hora.
import { REST, Routes } from 'discord.js';
import { lerAmbiente } from './ambiente.js';
import { carregarComandos } from './carregar-comandos.js';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = lerAmbiente('DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID');

const comandos = await carregarComandos();
const body = [...comandos.values()].map(({ data }) => data.toJSON());

// O PUT substitui a lista inteira: comandos apagados do código somem do servidor.
const registrados = await new REST()
  .setToken(DISCORD_TOKEN)
  .put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body });

console.log(`Comandos registrados: ${registrados.map(({ name }) => name).join(', ')}`);
