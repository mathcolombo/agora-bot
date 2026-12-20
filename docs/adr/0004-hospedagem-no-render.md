# 0004. Hospedagem no Render, com Docker

- Status: aceita
- Data: 2026-12-20

## Contexto

O bot precisa ficar ligado fora da máquina de alguém. O plano gratuito do Render só cobre "Web Services", que precisam responder em uma porta HTTP e dormem depois de 15 minutos sem receber requisições. A conexão do bot com o Discord é de saída e não conta como tráfego, então ela não mantém o serviço acordado.

## Decisão

- O deploy usa o `Dockerfile` da raiz, com `node:22-slim`. A base é Debian, e não Alpine, porque o `@napi-rs/canvas` tem binário pronto para glibc.
- `src/saude.js` sobe um servidor HTTP mínimo quando `PORT` está definida. Ele responde 200 com o bot conectado e 503 enquanto não está. Rodando local, sem `PORT`, nada sobe.
- As variáveis vêm do painel do Render. O `.env` não entra na imagem.
- `npm run deploy` continua sendo rodado à mão, fora do Render.

## Consequências

- Sem um serviço externo chamando a URL a cada poucos minutos, o bot fica offline depois de 15 minutos parado e só volta quando alguém abre a URL.
- Trocar de hospedagem exige pouco: qualquer lugar que rode Docker serve, e o servidor de saúde é inofensivo fora do Render.
- Vale rever se o grupo passar a pagar uma hospedagem: um "Background Worker" ou uma VPS dispensa o servidor HTTP.
