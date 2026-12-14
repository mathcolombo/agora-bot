# 0002. Gerador de imagem independente do Discord

- Status: aceita
- Data: 2026-12-13

## Contexto

Ajustar o visual da imagem exige muitas tentativas, e mais de uma feature vai gerar citações.

## Decisão

`src/imagem/gerador.js` recebe texto, autor e retrato e devolve um PNG. Ele não importa discord.js nem conhece interações, menções ou usuários.

## Consequências

- A imagem é testada com `npm run teste:imagem`, sem token nem servidor.
- `/frase` e "Eternizar frase" usam a mesma função.
- Quem chama precisa limpar o texto e resolver as menções antes.
