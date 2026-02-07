#!/bin/bash

# Hook de seguridad para OlmoDesign — valida comandos bash antes de ejecutar.
# Bloquea operaciones destructivas y advierte sobre operaciones sensibles.
#
# Exit codes:
#   0 — Permitido (puede incluir advertencia en stderr)
#   2 — Bloqueado (operación peligrosa)

COMMAND="$*"

# ─────────────────────────────────────────
# BLOQUEAR (exit 2) — Operaciones destructivas
# ─────────────────────────────────────────

# Eliminación catastrófica de archivos
if echo "$COMMAND" | grep -qE 'rm\s+(-rf|-fr)\s+/($|\s)'; then
  echo "❌ BLOQUEADO: rm -rf / — operación catastrófica" >&2
  exit 2
fi

# Eliminación de base de datos
if echo "$COMMAND" | grep -qiE 'DROP\s+DATABASE'; then
  echo "❌ BLOQUEADO: DROP DATABASE — eliminación de base de datos" >&2
  exit 2
fi

# Eliminación de schema
if echo "$COMMAND" | grep -qiE 'DROP\s+SCHEMA'; then
  echo "❌ BLOQUEADO: DROP SCHEMA — eliminación de schema" >&2
  exit 2
fi

# DELETE masivo sin WHERE específico
if echo "$COMMAND" | grep -qiE 'DELETE\s+FROM.*WHERE\s+1'; then
  echo "❌ BLOQUEADO: DELETE FROM...WHERE 1 — eliminación masiva" >&2
  exit 2
fi

# TRUNCATE sin condiciones
if echo "$COMMAND" | grep -qiE 'TRUNCATE\s+' | grep -qvE 'TRUNCATE.*IF'; then
  echo "❌ BLOQUEADO: TRUNCATE — vaciado de tabla" >&2
  exit 2
fi

# Escritura a /dev/
if echo "$COMMAND" | grep -qE '>\s*/dev/'; then
  echo "❌ BLOQUEADO: escritura a /dev/ — operación peligrosa" >&2
  exit 2
fi

# Formateo de discos
if echo "$COMMAND" | grep -qE 'mkfs\.' ; then
  echo "❌ BLOQUEADO: mkfs — formateo de disco" >&2
  exit 2
fi

# dd destructivo
if echo "$COMMAND" | grep -qE 'dd\s+if='; then
  echo "❌ BLOQUEADO: dd — escritura raw a disco" >&2
  exit 2
fi

# Permisos inseguros
if echo "$COMMAND" | grep -qE 'chmod\s+777'; then
  echo "❌ BLOQUEADO: chmod 777 — permisos inseguros" >&2
  exit 2
fi

# prisma migrate reset en producción
if echo "$COMMAND" | grep -qE 'prisma\s+migrate\s+reset' && [ "$NODE_ENV" = "production" ]; then
  echo "❌ BLOQUEADO: prisma migrate reset en producción" >&2
  exit 2
fi

# ─────────────────────────────────────────
# ADVERTIR (exit 0 + stderr) — Operaciones sensibles
# ─────────────────────────────────────────

# Migraciones
if echo "$COMMAND" | grep -qE 'prisma\s+migrate\s+(dev|deploy)'; then
  echo "⚠️  ADVERTENCIA: Migración de BD — verificar que es intencional" >&2
  exit 0
fi

# Publicación
if echo "$COMMAND" | grep -qE 'npm\s+publish|docker\s+push'; then
  echo "⚠️  ADVERTENCIA: Publicación — verificar versión y destino" >&2
  exit 0
fi

# Force push
if echo "$COMMAND" | grep -qE 'git\s+push\s+--force'; then
  echo "⚠️  ADVERTENCIA: git push --force — puede sobrescribir historial remoto" >&2
  exit 0
fi

# Deploy
if echo "$COMMAND" | grep -qE 'docker\s+compose.*up.*-d.*prod'; then
  echo "⚠️  ADVERTENCIA: Deploy a producción — verificar variables de entorno" >&2
  exit 0
fi

# Traefik: manipulación de la red compartida
if echo "$COMMAND" | grep -qE 'docker\s+network\s+(rm|remove).*traefik'; then
  echo "❌ BLOQUEADO: eliminación de red Traefik compartida" >&2
  exit 2
fi

# npm install sin --save
if echo "$COMMAND" | grep -qE 'npm\s+install\s+[^-]' | grep -qvE '--save|--save-dev|-S|-D'; then
  echo "⚠️  ADVERTENCIA: npm install sin --save — considerar pnpm add" >&2
  exit 0
fi

# prisma db seed
if echo "$COMMAND" | grep -qE 'prisma\s+db\s+seed'; then
  echo "⚠️  ADVERTENCIA: Seeding de BD — verificar entorno correcto" >&2
  exit 0
fi

# Permitido
exit 0
