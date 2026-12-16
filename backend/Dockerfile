# API del Hotel Bahía: imagen por etapas, sin privilegios y con HEALTHCHECK

# 1) dependencias completas para compilar
# Espejo de la imagen oficial de Node: Docker Hub limita las descargas desde los runners (429)
FROM public.ecr.aws/docker/library/node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# 2) imagen final: solo lo necesario para correr
FROM public.ecr.aws/docker/library/node:22-slim AS runtime
ARG APP_VERSION=dev
ARG GIT_COMMIT=dev
ENV NODE_ENV=production \
    PORT=3000 \
    APP_VERSION=${APP_VERSION} \
    GIT_COMMIT=${GIT_COMMIT}
WORKDIR /app
COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node docker-entrypoint.sh ./
# el usuario node ya viene en la imagen oficial: nada corre como root
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["sh", "docker-entrypoint.sh"]
