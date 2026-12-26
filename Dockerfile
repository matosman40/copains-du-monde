# L'oreille (reconnaissance de la parole) est téléchargée une fois, à la construction
FROM --platform=$BUILDPLATFORM debian:bookworm-slim AS oreille
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates bzip2
RUN mkdir /o && curl -fsSL --retry 5 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.tar.bz2 | tar xj -C /tmp \
 && cd /tmp/sherpa-onnx-whisper-base && cp base-encoder.int8.onnx base-decoder.int8.onnx base-tokens.txt /o/

FROM node:22-bookworm-slim
LABEL org.opencontainers.image.source="https://github.com/matosman40/copains-du-monde"
LABEL org.opencontainers.image.description="Les Copains du Monde : jeu éducatif en français, anglais, indonésien et espagnol, dès 4 ans"
RUN apt-get update && apt-get install -y --no-install-recommends openssl tzdata ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY app/package.json ./
RUN npm install --omit=dev --no-audit --no-fund && ln -s "$(ls -d /srv/node_modules/sherpa-onnx-linux-*)" /srv/lib && npm cache clean --force
COPY --from=oreille /o /srv/oreille
# le lien sécurisé gratuit : le jeu lance lui-même le tunnel, le surveille et le relance
COPY --from=cloudflare/cloudflared:latest /usr/local/bin/cloudflared /usr/local/bin/cloudflared
COPY app ./
ARG BUILD_SHA=""
ENV BUILD_SHA=$BUILD_SHA NODE_ENV=production DATA_DIR=/data PORT=8105 HTTPS_PORT=8106 TZ=Europe/Paris OREILLE_DIR=/srv/oreille LD_LIBRARY_PATH=/srv/lib
VOLUME /data
EXPOSE 8105 8106
HEALTHCHECK --interval=60s --timeout=6s --start-period=15s CMD node -e "fetch('http://127.0.0.1:8105/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.mjs"]
