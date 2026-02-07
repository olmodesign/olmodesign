---
name: migration-generator
description: >
  Genera migraciones Prisma con convenciones de OlmoDesign.
  Usar para crear, modificar o documentar migraciones de BD.
allowed-tools: Bash(node *), Bash(npx prisma *)
---

## Uso

```bash
node .claude/skills/migration-generator/generate.js '{
  "action": "add_column",
  "model": "Customer",
  "table": "customers",
  "changes": [
    { "column": "website", "type": "string_nullable", "after": "email" }
  ],
  "migration_name": "add_website_to_customers"
}'
```

## Acciones soportadas

- `add_column` — Añadir columna(s) a modelo existente
- `remove_column` — Eliminar columna(s) (genera SQL de backup)
- `add_index` — Añadir índice
- `add_relation` — Añadir FK y relación entre modelos
- `rename_column` — Renombrar columna (genera @map para retrocompatibilidad)

## Output

1. **Bloque Prisma** actualizado para copiar al schema
2. **Comando Prisma** para ejecutar la migración
3. **SQL de referencia** con el cambio esperado
4. **Checklist de verificación** pre y post migración

## Reglas

- SIEMPRE generar migración retrocompatible (no destructiva)
- Nuevas columnas nullable por defecto hasta confirmar datos
- Índices para FKs y campos frecuentemente filtrados
- Documentar cambio en comentario de migración
