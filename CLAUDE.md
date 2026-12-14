# Ágora

Bot de Discord para um servidor privado de amigos. Node 20.6+, ESM, discord.js v14 e @napi-rs/canvas, em JavaScript puro, sem etapa de build.

## Comandos

```bash
npm run teste:imagem                       # gera exemplos em saida/, sem Discord
npm run teste:imagem -- "Frase" "Platão"   # gera uma frase específica
npm run deploy                             # registra os comandos no GUILD_ID
npm start                                  # liga o bot
```

`deploy` e `start` usam o token real do `.env` e agem no servidor do grupo: só rode se for pedido. Não há testes automatizados. Ao mexer na imagem, rode `teste:imagem` e olhe os PNGs.

## Regras

- Código, comentários, textos do bot e documentação em português.
- `src/imagem/gerador.js` não importa nada do Discord.
- Cada comando fica em `src/commands/<feature>/<comando>.js` e exporta `data`, `execute` e, se precisar, `autocomplete`. O carregamento é automático.
- Código usado por mais de uma feature fica em `src/`, não dentro de `commands/`.
- Texto vindo do Discord passa por `src/texto.js` antes de virar imagem.
- Respostas que geram imagem usam `deferReply`. Avisos de erro ao usuário são efêmeros.
- Variáveis novas entram também no `.env.example`, sem valor. Nunca leia nem mostre o `.env`.
- Arquivos de retrato: minúsculas, sem acentos, separados por hífen (`alan-turing.jpg`).
- Retratos novos entram em `pensadores.json` e em `CREDITOS.md`, com a licença da foto conferida na página do arquivo.
- Commits: `tipo: o que foi feito`, por exemplo `feat: adiciona copiador de frases` ou `fix: corrige quebra de linha`.

## Documentação

Leia só o que a tarefa pedir:

- `docs/arquitetura.md`: caminho de uma interação e papel de cada módulo. Leia antes de mudar a estrutura.
- `docs/adr/`: decisões tomadas e seus motivos. Leia antes de trocar dependência ou padrão.
- `docs/features/`: o que cada feature deve fazer. Leia antes de implementar ou alterar uma.

Atualize o documento afetado no mesmo commit da mudança. Uma decisão difícil de reverter pede um ADR novo, a partir de `docs/adr/modelo.md`.
