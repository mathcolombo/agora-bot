# Arquitetura

## Caminho de um comando

```
Discord → index.js → commands/<feature>/<comando>.js → texto.js, pensadores.js
                                                     → imagem/gerador.js → PNG → Discord
```

1. Ao ligar, `index.js` chama `carregar-comandos.js`, que importa todos os `commands/*/*.js` e os guarda pelo nome.
2. Quando chega uma interação, `index.js` procura o comando e chama `execute` ou `autocomplete`. Comandos de barra e de menu de contexto seguem o mesmo caminho.
3. O comando lê as opções, limpa os textos, pede a imagem ao gerador e responde.
4. Se algo falhar, `index.js` registra o erro no console e avisa quem usou o comando. Os comandos não precisam de `try/catch` próprio para isso.

`deploy-commands.js` usa o mesmo carregador. Por isso, um comando novo não precisa ser listado em lugar nenhum.

## Módulos

| Arquivo em `src/` | Papel |
| --- | --- |
| `index.js` | Liga o bot, encaminha interações e trata erros |
| `deploy-commands.js` | Substitui a lista de comandos do servidor pela do código |
| `carregar-comandos.js` | Encontra e valida os comandos |
| `ambiente.js` | Confere as variáveis de ambiente obrigatórias |
| `saude.js` | Servidor HTTP de saúde, ligado só quando há `PORT` (ver [ADR 0004](adr/0004-hospedagem-no-render.md)) |
| `texto.js` | Remove emojis do servidor e troca menções por nomes |
| `pensadores.js` | Lê `pensadores.json`, sorteia e busca por nome |
| `imagem/gerador.js` | Desenha a citação |
| `imagem/paleta.js` | Escolhe as cores a partir do retrato |

## Gerador de imagem

`gerarImagem({ texto, autor, retrato })` devolve um `Buffer` PNG de 1200x630.

- `retrato` pode ser caminho, URL ou `Buffer`. Sem ele, a frase ocupa a imagem inteira.
- O fundo e a assinatura usam o matiz dominante do trecho visível do retrato, com luminosidade fixa para a frase continuar legível.
- A fonte da frase diminui de 64 até 24 px. Se ainda não couber, o texto é cortado com reticências.
- As duas fontes são registradas com nomes de família diferentes. Com o mesmo nome, a itálica é usada também na frase.
- Emojis usam a Noto Color Emoji. O texto é medido e desenhado em pedaços, cada um com a sua fonte, para não depender da troca automática de fonte do canvas, que procura fontes do sistema. O container não tem nenhuma.
- Quebras e cortes são feitos por grafema, para não partir emojis como 👍🏽 ou 🇧🇷.

## Hospedagem

Em produção o bot roda no Render a partir do `Dockerfile`. As variáveis vêm do painel, não do `.env`, e o `index.js` desliga o cliente com calma ao receber `SIGTERM`. Os motivos estão no [ADR 0004](adr/0004-hospedagem-no-render.md).

## Permissões no Discord

O bot usa só o intent `Guilds`, sem nenhum intent privilegiado. Os nomes das menções são buscados um a um pela API.
