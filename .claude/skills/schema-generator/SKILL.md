---
name: schema-generator
description: >
  Genera schemas de BD (Prisma models) siguiendo las convenciones de OlmoDesign.
  Usar SIEMPRE para crear modelos nuevos. NUNCA escribir schemas manualmente.
allowed-tools: Bash(node *)
---

## Uso

```bash
node .claude/skills/schema-generator/generate.js '{
  "model": "Customer",
  "table": "customers",
  "module": "clients",
  "columns": [
    { "name": "name", "type": "string" },
    { "name": "email", "type": "string" },
    { "name": "company", "type": "string_nullable" },
    { "name": "phone", "type": "string_nullable" },
    { "name": "notes", "type": "text_nullable" },
    { "name": "status", "type": "enum", "enum_name": "CustomerStatus", "values": ["active", "inactive", "archived"] }
  ],
  "relations": [
    { "model": "Project", "type": "one_to_many" }
  ],
  "indexes": [
    { "fields": ["email"], "unique": true }
  ]
}'
```

## Output

Genera dos bloques:
1. **Prisma model** — listo para copiar a `prisma/schema.prisma`
2. **SQL raw** — CREATE TABLE equivalente para referencia

## Reglas aplicadas automáticamente

- PK: `id String @id @default(uuid())`
- Timestamps: `createdAt`, `updatedAt` con `@map()` a snake_case
- Soft-delete: `deletedAt DateTime?` con `@map("deleted_at")`
- Table mapping: `@@map("{table}")` con snake_case plural
- Field mapping: `@map("{snake_case}")` en campos compuestos
- Índices: `@@index()` en FKs y campos frecuentemente filtrados
