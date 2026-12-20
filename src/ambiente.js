/** Lê variáveis de ambiente obrigatórias (do .env ou do painel da hospedagem) e avisa quais faltam. */
export function lerAmbiente(...nomes) {
  const faltando = nomes.filter((nome) => !process.env[nome]);
  if (faltando.length) {
    console.error(`Faltam variáveis de ambiente (no .env ou no painel da hospedagem): ${faltando.join(', ')}`);
    process.exit(1);
  }
  return Object.fromEntries(nomes.map((nome) => [nome, process.env[nome]]));
}
