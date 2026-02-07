---
name: docker-scaffolder
description: >
  Genera Dockerfiles y docker-compose configs para OlmoDesign.
  Usar para configurar entornos de desarrollo y producción.
allowed-tools: Bash(node *)
---

## Uso

```bash
node .claude/skills/docker-scaffolder/generate.js '{
  "env": "development",
  "services": ["app", "db", "redis"]
}'
```

## Entornos

- `development` — hot-reload, volúmenes montados, debug
- `production` — multi-stage build, optimizado, healthchecks

## Servicios disponibles

- `app` — Next.js application (con labels Traefik para olmodesign.es)
- `db` — PostgreSQL 16
- `redis` — Redis (para sessions/cache si se necesita)

## Infraestructura

- **Traefik** ya desplegado como servicio compartido en el servidor
- **SSL**: Let's Encrypt automático via Traefik
- **Dominio**: olmodesign.es
- **Red Docker**: los contenedores deben conectarse a la red externa de Traefik

## Archivos generados

- `Dockerfile` (multi-stage: deps → build → runner)
- `docker-compose.yml`
- `docker-compose.prod.yml` (override producción)
- `.dockerignore`
