# /frase

Status: implementada em `src/commands/frase/frase.js`

Transforma um texto em imagem de citação, no estilo do antigo PhiloBot.

## Opções

- `texto`: obrigatório, até 280 caracteres.
- `autor`: opcional, até 80 caracteres, com sugestões do `pensadores.json`.

## Comportamento

- Sem autor, sorteia um pensador.
- Quando a pessoa tem mais de um retrato, sorteia entre eles.
- O autor é comparado sem diferenciar acentos e maiúsculas: "platao" encontra "Platão".
- Com um autor fora da lista, a imagem sai sem retrato.
- Menções de pessoas viram o nome delas no servidor, ou "alguém" se a pessoa não for encontrada.
- Emojis comuns aparecem na imagem, no texto e no autor. A frase pode ser só de emojis.
- Emojis do servidor (`<:nome:id>`) são removidos, porque são imagens do Discord e não estão na fonte. Se não sobrar nada, o bot avisa só quem usou o comando.

## Imagem

Retrato colorido à esquerda, com degradê escuro. O fundo e a assinatura usam a cor dominante do retrato; em retratos sem cor, ficam neutros. Frase entre aspas à direita, em Playfair Display, com emojis coloridos da Noto Color Emoji, e nome do autor embaixo, em itálico.
