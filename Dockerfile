# Imagem do Ágora para o Render (ou qualquer lugar que rode Docker).
# Debian slim, e não Alpine: o @napi-rs/canvas tem binário pronto para glibc.
FROM node:22-slim

ENV NODE_ENV=production
# O Render injeta a própria PORT; este valor só vale fora dele.
ENV PORT=10000

WORKDIR /app

# Dependências primeiro, para o cache do Docker reaproveitar esta camada
# quando só o código mudar.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY assets ./assets
COPY src ./src

USER node
EXPOSE 10000

# Sem --env-file: no Render as variáveis vêm do painel, não de um .env.
CMD ["node", "src/index.js"]
