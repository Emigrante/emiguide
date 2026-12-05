FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Tells Guiderr it runs in a container (localhost is then the container itself).
ENV GUIDERR_IN_DOCKER=1

# Version info shown in the admin panel and /api/health (set by the GitHub workflow).
ARG APP_VERSION=""
ARG APP_COMMIT=""
ARG BUILD_DATE=""
ENV APP_VERSION=$APP_VERSION \
    APP_COMMIT=$APP_COMMIT \
    BUILD_DATE=$BUILD_DATE

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/server.ts ./server.ts
# Shared code the server imports from src/ (types, e-mail templates, filters, versions). All of src/ is
# copied, so a new import from src/ cannot leave the image unable to start; it is only a few hundred kB.
COPY --from=builder /app/src ./src

RUN mkdir -p /app/data && chown -R node:node /app
USER node

EXPOSE 3000
VOLUME ["/app/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["npm", "start"]
