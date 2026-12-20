// Gera imagens de exemplo em saida/, sem precisar do Discord.
// Uso: npm run teste:imagem                        (todos os exemplos)
//      npm run teste:imagem -- "Frase" "Platão"    (uma frase sua)
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { gerarImagem } from '../src/imagem/gerador.js';
import { escolherPensador } from '../src/pensadores.js';

const LONGA =
  'A vida sem reflexão não merece ser vivida, mas a vida com reflexão demais também cansa, e por isso recomendo a todos uma pausa para o café, duas fatias de bolo e uma boa conversa com os amigos antes de voltar a perguntar, pela milésima vez, qual é afinal o sentido de tudo isso aqui hoje.';

const [texto, autor] = process.argv.slice(2);
const exemplos = texto
  ? { exemplo: { texto, autor } }
  : {
      curta: { texto: 'Só sei que nada sei.', autor: 'Sócrates' },
      media: { texto: 'Quem chega atrasado na call já perdeu metade da discussão e toda a razão.', autor: 'Platão' },
      longa: { texto: LONGA, autor: 'Friedrich Nietzsche' },
      'palavra-gigante': { texto: 'k'.repeat(280), autor: 'Aristóteles' },
      'cortada': { texto: `${LONGA}\n`.repeat(5), autor: 'Platão' },
      'so-emojis': { texto: '🤔🍷', autor: 'Sócrates' },
      'com-emojis': { texto: 'Hoje tem churrasco 🔥🥩 e ninguém sai cedo 👍🏽🇧🇷', autor: 'Platão 🏛️' },
      'emojis-e-simbolos': { texto: 'A Ágora™ é marca® registrada © 2026 ❤️ 1️⃣', autor: 'Sócrates' },
      'emojis-sem-espaco': { texto: '😂👍🏽🇧🇷👨‍👩‍👧'.repeat(30), autor: 'Aristóteles' },
      'sem-retrato': { texto: 'Amanhã eu começo.', autor: 'Um amigo com um nome bem comprido' },
    };

const pasta = fileURLToPath(new URL('../saida/', import.meta.url));
await mkdir(pasta, { recursive: true });

for (const [nome, frase] of Object.entries(exemplos)) {
  const caminho = `${pasta}${nome}.png`;
  await writeFile(caminho, await gerarImagem({ texto: frase.texto, ...escolherPensador(frase.autor) }));
  console.log(`Imagem salva em ${caminho}`);
}
