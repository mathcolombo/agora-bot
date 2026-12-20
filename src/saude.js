import { createServer } from 'node:http';

/**
 * Sobe um servidor HTTP mínimo na porta PORT. O Render só mantém de graça
 * "Web Services", que precisam responder em uma porta; o bot em si não usa HTTP.
 * Responde 200 quando o cliente do Discord está pronto e 503 enquanto não está.
 * Sem PORT definida (rodando local), não sobe nada.
 * @param {import('discord.js').Client} client
 * @returns {import('node:http').Server | undefined}
 */
export function iniciarServidorDeSaude(client) {
  const porta = Number(process.env.PORT);
  if (!porta) return undefined;

  const servidor = createServer((_req, res) => {
    const pronto = client.isReady();
    res.writeHead(pronto ? 200 : 503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(pronto ? 'Ágora online' : 'Ágora conectando');
  });

  servidor.listen(porta, () => console.log(`Servidor de saúde ouvindo na porta ${porta}.`));
  return servidor;
}
