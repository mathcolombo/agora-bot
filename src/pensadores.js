import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PASTA = new URL('../assets/pensadores/', import.meta.url);

const pensadores = JSON.parse(readFileSync(new URL('pensadores.json', PASTA), 'utf8')).map(
  ({ nome, arquivo }) => ({ autor: nome, retrato: fileURLToPath(new URL(arquivo, PASTA)) }),
);

// O mesmo nome pode aparecer mais de uma vez no JSON, com retratos diferentes.
const nomes = [...new Set(pensadores.map(({ autor }) => autor))];

/** Ignora acentos e maiúsculas: "platao" encontra "Platão". */
const normalizar = (texto) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];

/**
 * Sem nome, sorteia um pensador. Com nome, sorteia entre os retratos dele. Com o
 * nome de alguém fora do JSON, devolve só o autor, sem retrato.
 */
export function escolherPensador(nome) {
  const procurado = normalizar(nome || sortear(nomes));
  return sortear(pensadores.filter(({ autor }) => normalizar(autor) === procurado)) ?? { autor: nome };
}

/** Nomes que contêm o trecho digitado, para o autocomplete. */
export function buscarNomes(trecho) {
  const procurado = normalizar(trecho);
  return nomes.filter((autor) => normalizar(autor).includes(procurado));
}
