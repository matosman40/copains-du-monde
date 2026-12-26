FROM node:22-alpine
LABEL org.opencontainers.image.source="https://github.com/matosman40/copains-du-monde"
LABEL org.opencontainers.image.description="Les Copains du Monde : jeu éducatif en français, anglais, indonésien et espagnol, dès 4 ans"
ARG BUILD_SHA=""
ENV BUILD_SHA=$BUILD_SHA NODE_ENV=production DATA_DIR=/data PORT=8105 HTTPS_PORT=8106 TZ=Europe/Paris
RUN apk add --no-cache openssl tzdata
WORKDIR /srv
COPY app ./
VOLUME /data
EXPOSE 8105 8106
HEALTHCHECK --interval=60s --timeout=6s --start-period=10s CMD wget -qO- http://127.0.0.1:8105/api/health || exit 1
CMD ["node", "server.mjs"]
