# Stage 1: Dependências de produção
FROM node:18-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Stage 2: Validação (lint + testes) - use: docker build --target test .
FROM node:18-alpine AS test
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run lint && npm test

# Stage 3: Produção
FROM node:18-alpine AS production
WORKDIR /app

# Segurança: usuário não-root
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=dependencies /app/node_modules ./node_modules
COPY src/ ./src/
COPY package.json ./

# Health check integrado
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

USER appuser
EXPOSE 3001
ENV NODE_ENV=production
ENV PORT=3001
CMD ["node", "src/server.js"]
