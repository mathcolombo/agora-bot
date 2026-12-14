# 0001. JavaScript puro, sem etapa de build

- Status: aceita
- Data: 2026-12-13

## Contexto

O Ágora é um projeto pequeno, para um grupo de amigos, e deve crescer aos poucos.

## Decisão

Usar Node 20+ com ESM, discord.js v14 e @napi-rs/canvas. As variáveis são carregadas com `node --env-file=.env`, sem dotenv.

## Consequências

- O código roda direto, sem compilar, e o projeto tem só duas dependências diretas.
- `--env-file` exige Node 20.6 ou mais novo.
- Não há checagem de tipos. Vale rever se o projeto crescer a ponto de isso causar erros frequentes.
