# 0003. Comandos em pastas por feature, registrados em um só servidor

- Status: aceita
- Data: 2026-12-13

## Contexto

O bot vai ganhar várias features e atende um único servidor.

## Decisão

Cada feature tem uma pasta em `src/commands/`, e seus arquivos são carregados automaticamente. Durante o desenvolvimento, `npm run deploy` registra os comandos só no `GUILD_ID`.

## Consequências

- Criar um comando é criar um arquivo, sem editar uma lista central.
- Todo `.js` dentro de `src/commands/<feature>/` precisa ser um comando. Código de apoio fica em `src/`.
- O registro substitui a lista do servidor: um comando apagado do código some no próximo `deploy`.
- Usar o bot em outros servidores exige rever o registro.
