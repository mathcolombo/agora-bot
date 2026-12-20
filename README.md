# Ágora

Bot de Discord para um servidor privado de amigos. Por enquanto, ele faz uma coisa:

**`/frase`** transforma um texto em imagem de citação, no estilo do antigo PhiloBot.

| Opção | | |
| --- | --- | --- |
| `texto` | obrigatória | A frase, com até 280 caracteres. Menções viram o nome da pessoa. Emojis comuns aparecem na imagem; os do servidor são removidos. |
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

## Hospedar no Render

O bot sobe pelo `Dockerfile`. No [Render](https://dashboard.render.com):

1. **New → Web Service** e escolha este repositório. O Render detecta o `Dockerfile` e usa a linguagem **Docker**.
2. Em **Instance Type**, escolha **Free**.
3. Em **Environment Variables**, adicione `DISCORD_TOKEN`. `CLIENT_ID` e `GUILD_ID` não são usados pelo bot rodando, só pelo `npm run deploy`. Não crie `PORT`: o Render define sozinho.
4. Em **Advanced**, coloque `/` em **Health Check Path**.
5. Crie o serviço. O log deve mostrar `Ágora online como ...`.

Os comandos continuam sendo registrados da sua máquina, com `npm run deploy`.

No plano gratuito, o serviço dorme depois de 15 minutos sem requisições HTTP, e a conexão com o Discord não conta. Dormindo, o bot fica offline e os comandos falham. Para mantê-lo acordado, cadastre a URL do serviço (`https://<nome>.onrender.com`) em um monitor gratuito como o UptimeRobot ou o cron-job.org, chamando a cada 10 minutos. Um único serviço ligado o mês todo cabe nas horas gratuitas do Render.

Para testar a imagem local:

```bash
docker build -t agora-bot .
docker run --rm --env-file .env -e PORT=10000 -p 10000:10000 agora-bot
```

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

O nome do arquivo fica em minúsculas, sem acentos e com hífens. Para dar mais de um retrato à mesma pessoa, repita o `nome` com outro `arquivo`: o bot sorteia entre eles.

Retratos na vertical, com o rosto no centro ou um pouco à esquerda e pelo menos 540x630 px, funcionam melhor. O bot cuida do corte e do degradê e tira da própria imagem a cor do fundo. Reinicie o bot para carregar a mudança.

## Adicionar um comando

Crie `src/commands/<feature>/<comando>.js`. O arquivo é carregado sozinho e precisa exportar:

- `data`: um `SlashCommandBuilder` ou `ContextMenuCommandBuilder`;
- `execute(interaction)`;
- `autocomplete(interaction)`, se alguma opção usar autocomplete.

## Documentação

- [Arquitetura](docs/arquitetura.md): como o código se organiza
- [Decisões](docs/adr/): o que foi decidido e por quê
- [Features](docs/features/): o que cada comando faz e o que vem a seguir
- [CLAUDE.md](CLAUDE.md): instruções para o Claude Code

## Créditos

As fontes Playfair Display e Noto Color Emoji usam a licença OFL ([Playfair](assets/fontes/OFL.txt), [Noto](assets/fontes/OFL-NotoColorEmoji.txt)). Os créditos dos retratos estão em [CREDITOS.md](assets/pensadores/CREDITOS.md).
