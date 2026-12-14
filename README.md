# Ágora

Bot de Discord para um servidor privado de amigos. Por enquanto, ele faz uma coisa:

**`/frase`** transforma um texto em imagem de citação, no estilo do antigo PhiloBot.

| Opção | | |
| --- | --- | --- |
| `texto` | obrigatória | A frase, com até 280 caracteres. Menções viram o nome da pessoa e emojis são removidos. |
| `autor` | opcional | Quem assina. Vazio, sorteia um pensador. Com um nome fora da lista, a imagem sai sem retrato. |

## Configurar o bot no Discord

1. Abra o [Discord Developer Portal](https://discord.com/developers/applications), clique em **New Application** e dê o nome "Ágora".
2. Em **General Information**, copie o **Application ID**. Ele é o `CLIENT_ID`.
3. Em **Bot**, clique em **Reset Token** e copie o token. Ele é o `DISCORD_TOKEN` e só aparece uma vez. Quem tem o token controla o bot, então não o compartilhe. Se vazar, gere outro no mesmo lugar.
4. Ainda em **Bot**, deixe desligadas as opções de **Privileged Gateway Intents**. O Ágora não precisa delas.
5. Para que só você possa adicionar o bot a servidores, vá em **Installation**, mude **Install Link** para **None** e salve. Depois, desligue **Public Bot** em **Bot**.
6. Em **OAuth2**, no **URL Generator**, marque os escopos `bot` e `applications.commands`. Não é preciso marcar nenhuma permissão. Abra a URL gerada e escolha o seu servidor.
7. No Discord, ative o **Modo desenvolvedor** nas configurações avançadas do usuário. Depois clique com o botão direito no servidor e em **Copiar ID do servidor**. Ele é o `GUILD_ID`.

## Rodar

É preciso ter o Node 20.6 ou mais novo.

```bash
npm install
cp .env.example .env
```

Preencha o `.env` com os três valores acima. Depois registre os comandos e ligue o bot:

```bash
npm run deploy
npm start
```

Rode `npm run deploy` de novo só quando criar, apagar ou mudar a definição de um comando (nome, descrição, opções). Os comandos são registrados apenas no servidor do `GUILD_ID`.

## Testar a imagem sem o Discord

```bash
npm run teste:imagem
npm run teste:imagem -- "Amanhã eu começo." "Platão"
```

As imagens são salvas em `saida/`.

## Adicionar um pensador

Coloque a imagem em `assets/pensadores/` e acrescente uma linha ao `pensadores.json`:

```json
{ "nome": "Simone de Beauvoir", "arquivo": "beauvoir.jpg" }
```

Retratos na vertical, com o rosto no centro, funcionam melhor. O bot cuida do preto e branco, do corte e do degradê. Reinicie o bot para carregar a mudança.

## Adicionar um comando

Crie `src/commands/<feature>/<comando>.js`. O arquivo é carregado sozinho e precisa exportar:

- `data`: um `SlashCommandBuilder` ou `ContextMenuCommandBuilder`;
- `execute(interaction)`;
- `autocomplete(interaction)`, se alguma opção usar autocomplete.

## Estrutura

```
src/
  index.js               liga o bot e encaminha as interações
  deploy-commands.js     registra os comandos no servidor
  carregar-comandos.js   encontra os comandos em commands/
  ambiente.js            confere as variáveis do .env
  pensadores.js          lê, sorteia e busca pensadores
  texto.js               troca menções e remove emojis
  commands/frase/        /frase
  imagem/gerador.js      desenha a imagem, sem depender do Discord
scripts/testar-gerador.js
assets/fontes/           Playfair Display
assets/pensadores/       retratos e pensadores.json
```

### Próximo passo: "Eternizar frase"

Será um comando de menu de contexto que transforma uma mensagem do servidor em citação. A base está pronta: o `index.js` já encaminha comandos de menu de contexto, `texto.js` limpa mensagens e `gerarImagem` aceita a URL de um avatar como `retrato` e encurta textos longos demais.

## Créditos

A fonte Playfair Display usa a licença [OFL](assets/fontes/OFL.txt). Os créditos dos retratos estão em [CREDITOS.md](assets/pensadores/CREDITOS.md).
