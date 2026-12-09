# Catálogo MARBE — imagem do servidor para hospedagem (Render/Railway/VPS)
FROM oven/bun:1-slim

WORKDIR /app

# O servidor autônomo (deploy/server.ts) não usa nenhuma dependência npm:
# só Bun, SQLite e os arquivos do site. Por isso não há etapa de install.
COPY . .

ENV NODE_ENV=production
# Na hospedagem, monte um disco persistente neste caminho (ver DEPLOY.md)
ENV DATA_DIR=/var/data
EXPOSE 3000

CMD ["bun", "run", "deploy/server.ts"]
