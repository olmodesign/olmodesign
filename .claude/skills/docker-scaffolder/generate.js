#!/usr/bin/env node

/**
 * Generador de configuración Docker para OlmoDesign (Next.js + PostgreSQL + Traefik).
 * Traefik ya está desplegado como servicio compartido con SSL Let's Encrypt.
 * Dominio: olmodesign.es
 *
 * Uso: node generate.js '<json_config>'
 */

const config = JSON.parse(process.argv[2] || '{"env":"development","services":["app","db"]}');
const {
  env = 'development',
  services = ['app', 'db'],
  domain = 'olmodesign.es',
  traefik_network = 'traefik-public',
  traefik_certresolver = 'letsencrypt',
} = config;

// ─────────────────────────────────────────
// Dockerfile (multi-stage)
// ─────────────────────────────────────────
function generateDockerfile() {
  return `# Dockerfile para OlmoDesign — Next.js multi-stage build
# Generado por docker-scaffolder

# ── Etapa 1: Dependencias ──
FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ── Etapa 2: Build ──
FROM node:20-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generar Prisma client
RUN pnpm prisma generate

# Build Next.js (standalone output para imagen mínima)
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# ── Etapa 3: Runner (producción) ──
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]
`;
}

// ─────────────────────────────────────────
// docker-compose.yml (desarrollo local — sin Traefik)
// ─────────────────────────────────────────
function generateComposeDev() {
  const svc = {};

  if (services.includes('app')) {
    svc.app = `  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: deps
    command: pnpm dev
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://olmodesign:olmodesign_dev@db:5432/olmodesign_dev
      - NEXTAUTH_URL=http://localhost:3000
      - NEXTAUTH_SECRET=\${NEXTAUTH_SECRET:-dev-secret-change-in-production}
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped`;
  }

  if (services.includes('db')) {
    svc.db = `  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: olmodesign
      POSTGRES_PASSWORD: olmodesign_dev
      POSTGRES_DB: olmodesign_dev
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U olmodesign -d olmodesign_dev"]
      interval: 5s
      timeout: 3s
      retries: 5
    restart: unless-stopped`;
  }

  if (services.includes('redis')) {
    svc.redis = `  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    restart: unless-stopped`;
  }

  const volumes = ['volumes:'];
  if (services.includes('db')) volumes.push('  postgres_data:');
  if (services.includes('redis')) volumes.push('  redis_data:');

  return `# docker-compose.yml — OlmoDesign (desarrollo local)
# En desarrollo NO se usa Traefik, se expone puerto 3000 directamente.
# Generado por docker-scaffolder

services:
${Object.values(svc).join('\n\n')}

${volumes.join('\n')}
`;
}

// ─────────────────────────────────────────
// docker-compose.prod.yml (producción con Traefik)
// ─────────────────────────────────────────
function generateComposeProd() {
  return `# docker-compose.prod.yml — OlmoDesign (producción con Traefik)
# Traefik ya está desplegado como servicio compartido en el servidor.
# SSL automático via Let's Encrypt.
#
# Deploy: docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
# Generado por docker-scaffolder

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: runner
    command: ["node", "server.js"]
    volumes: []
    ports: []
    environment:
      - DATABASE_URL=\${DATABASE_URL}
      - NEXTAUTH_URL=https://${domain}
      - NEXTAUTH_SECRET=\${NEXTAUTH_SECRET}
    labels:
      # ── Traefik: activar servicio ──
      - "traefik.enable=true"

      # ── Router HTTP → redirige a HTTPS ──
      - "traefik.http.routers.olmodesign-http.rule=Host(\`${domain}\`)"
      - "traefik.http.routers.olmodesign-http.entrypoints=http"
      - "traefik.http.routers.olmodesign-http.middlewares=redirect-to-https@docker"

      # ── Router HTTPS (principal) ──
      - "traefik.http.routers.olmodesign.rule=Host(\`${domain}\`)"
      - "traefik.http.routers.olmodesign.entrypoints=https"
      - "traefik.http.routers.olmodesign.tls=true"
      - "traefik.http.routers.olmodesign.tls.certresolver=${traefik_certresolver}"

      # ── Servicio: puerto interno ──
      - "traefik.http.services.olmodesign.loadbalancer.server.port=3000"

      # ── Middleware: redirect HTTP → HTTPS ──
      - "traefik.http.middlewares.redirect-to-https.redirectscheme.scheme=https"
      - "traefik.http.middlewares.redirect-to-https.redirectscheme.permanent=true"

      # ── Headers de seguridad ──
      - "traefik.http.middlewares.olmodesign-headers.headers.stsSeconds=31536000"
      - "traefik.http.middlewares.olmodesign-headers.headers.stsIncludeSubdomains=true"
      - "traefik.http.middlewares.olmodesign-headers.headers.forceSTSHeader=true"
      - "traefik.http.middlewares.olmodesign-headers.headers.frameDeny=true"
      - "traefik.http.middlewares.olmodesign-headers.headers.contentTypeNosniff=true"
      - "traefik.http.middlewares.olmodesign-headers.headers.browserXssFilter=true"
      - "traefik.http.routers.olmodesign.middlewares=olmodesign-headers@docker"
    networks:
      - ${traefik_network}
      - default
    restart: always

  db:
    environment:
      POSTGRES_USER: \${POSTGRES_USER}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
      POSTGRES_DB: \${POSTGRES_DB}
    ports: []
    restart: always

networks:
  ${traefik_network}:
    external: true
`;
}

// ─────────────────────────────────────────
// .dockerignore
// ─────────────────────────────────────────
function generateDockerignore() {
  return `node_modules
.next
.git
.gitignore
.env
.env.local
.env.*.local
*.md
!README.md
docker-compose*.yml
Dockerfile
.dockerignore
.vscode
.idea
coverage
tests
`;
}

// ─────────────────────────────────────────
// .env.example
// ─────────────────────────────────────────
function generateEnvExample() {
  return `# ─── Base de datos ───
DATABASE_URL=postgresql://olmodesign:CHANGE_ME@db:5432/olmodesign_prod
POSTGRES_USER=olmodesign
POSTGRES_PASSWORD=CHANGE_ME
POSTGRES_DB=olmodesign_prod

# ─── NextAuth ───
NEXTAUTH_URL=https://${domain}
NEXTAUTH_SECRET=GENERATE_WITH_openssl_rand_base64_32

# ─── App ───
NODE_ENV=production
`;
}

// ─────────────────────────────────────────
// Output
// ─────────────────────────────────────────
const files = {
  'Dockerfile': generateDockerfile(),
  'docker-compose.yml': generateComposeDev(),
  'docker-compose.prod.yml': generateComposeProd(),
  '.dockerignore': generateDockerignore(),
  '.env.example': generateEnvExample(),
};

for (const [name, content] of Object.entries(files)) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`📄 ${name}`);
  console.log('─'.repeat(60));
  console.log(content);
}

console.log(`\n✅ Docker config generado para ${domain} con Traefik. ${Object.keys(files).length} archivos.`);
