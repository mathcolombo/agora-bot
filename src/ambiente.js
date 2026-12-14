/** Lê variáveis obrigatórias do .env e avisa quais estão faltando. */
export function lerAmbiente(...nomes) {
  const faltando = nomes.filter((nome) => !process.env[nome]);
  if (faltando.length) {
    console.error(`Preencha no .env: ${faltando.join(', ')}`);
    process.exit(1);
  }
  return Object.fromEntries(nomes.map((nome) => [nome, process.env[nome]]));
}
