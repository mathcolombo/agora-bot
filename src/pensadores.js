import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PASTA = new URL('../assets/pensadores/', import.meta.url);

const pensadores = JSON.parse(readFileSync(new URL('pensadores.json', PASTA), 'utf8')).map(
  ({ nome, arquivo }) => ({ autor: nome, retrato: fileURLToPath(new URL(arquivo, PASTA)) }),
);

/** Ignora acentos e maiúsculas: "platao" encontra "Platão". */
const normalizar = (texto) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/**
 * Sem nome, sorteia um pensador. Com o nome de alguém fora do JSON, devolve só o
 * autor, sem retrato.
 */
export function escolherPensador(nome) {
  if (!nome) return pensadores[Math.floor(Math.random() * pensadores.length)];
  const procurado = normalizar(nome);
  return pensadores.find(({ autor }) => normalizar(autor) === procurado) ?? { autor: nome };
}

/** Nomes que contêm o trecho digitado, para o autocomplete. */
export function buscarNomes(trecho) {
  const procurado = normalizar(trecho);
  return pensadores.map(({ autor }) => autor).filter((autor) => normalizar(autor).includes(procurado));
}
