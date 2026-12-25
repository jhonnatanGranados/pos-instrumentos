# 1. Compila la interfaz de React.
FROM node:24-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. Servidor de Express, que también entrega la interfaz ya compilada.
FROM node:24-alpine
ENV NODE_ENV=production WEB_DIR=/app/web PORT=3000
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/migrations ./migrations
COPY backend/src ./src
COPY --from=web /web/dist ./web
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
