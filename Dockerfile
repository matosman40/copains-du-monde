# L'oreille (reconnaissance de la parole) est téléchargée une fois, à la construction
FROM --platform=$BUILDPLATFORM debian:bookworm-slim AS oreille
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates bzip2
RUN mkdir /o && curl -fsSL --retry 5 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.tar.bz2 | tar xj -C /tmp \
 && cd /tmp/sherpa-onnx-whisper-base && cp base-encoder.int8.onnx base-decoder.int8.onnx base-tokens.txt /o/

# Le jeu allégé : programmes réduits et déjà compressés, dates tirées du contenu (une couche qui n'a pas changé ne se retélécharge pas)
FROM --platform=$BUILDPLATFORM node:22-bookworm-slim AS leger
WORKDIR /w
RUN npm init -y >/dev/null && npm install --no-audit --no-fund esbuild@0.25
COPY outils/leger.mjs /w/
COPY app /w/app
RUN node leger.mjs /w/app /w/sons

# Node seul, sans npm ni outils, et l'oreille
FROM node:22-bookworm-slim AS moteur
RUN apt-get update && apt-get install -y --no-install-recommends binutils && strip -o /node /usr/local/bin/node
WORKDIR /m
COPY app/package.json ./
RUN npm install --omit=dev --no-audit --no-fund && find node_modules \( -name '*.md' -o -name '*.map' -o -name '*.d.ts' \) -delete && ln -s "/srv/$(ls -d node_modules/sherpa-onnx-linux-*)" lib

FROM debian:bookworm-slim
LABEL org.opencontainers.image.source="https://github.com/matosman40/copains-du-monde"
LABEL org.opencontainers.image.description="Les Copains du Monde : jeu éducatif en français, anglais, indonésien et espagnol, dès 4 ans"
RUN apt-get update && apt-get install -y --no-install-recommends openssl tzdata ca-certificates libstdc++6 && rm -rf /var/lib/apt/lists/* /usr/share/doc /usr/share/man /usr/share/locale /var/cache/debconf/*
WORKDIR /srv
COPY --from=moteur /node /usr/local/bin/node
COPY --from=moteur /m/node_modules ./node_modules
COPY --from=moteur /m/lib ./lib
COPY --from=oreille /o /srv/oreille
# le lien sécurisé gratuit : le jeu lance lui-même le tunnel, le surveille et le relance
COPY --from=cloudflare/cloudflared:latest /usr/local/bin/cloudflared /usr/local/bin/cloudflared
COPY --from=leger /w/sons ./public
COPY --from=leger /w/app ./
ARG BUILD_SHA=""
ENV BUILD_SHA=$BUILD_SHA NODE_ENV=production DATA_DIR=/data PORT=8105 HTTPS_PORT=8106 TZ=Europe/Paris OREILLE_DIR=/srv/oreille LD_LIBRARY_PATH=/srv/lib
VOLUME /data
EXPOSE 8105 8106
HEALTHCHECK --interval=60s --timeout=6s --start-period=15s CMD node -e "fetch('http://127.0.0.1:8105/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.mjs"]
