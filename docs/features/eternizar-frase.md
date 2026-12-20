# Eternizar frase

Status: planejada

Comando de menu de contexto que transforma uma mensagem do servidor em citação, assinada por quem a escreveu.

## O que já existe

- `index.js` encaminha comandos de menu de contexto.
- `texto.js` remove emojis do servidor e troca menções. Emojis comuns são desenhados pelo gerador.
- `gerarImagem` aceita a URL de um avatar como `retrato` e corta textos longos demais.

## A decidir

- O retrato será o avatar da pessoa?
- O que fazer com mensagens sem texto, só com imagem ou figurinha?
- Mensagens muito longas são cortadas ou recusadas?
- Mensagens de bots podem ser eternizadas?
