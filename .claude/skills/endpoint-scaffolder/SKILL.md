---
name: endpoint-scaffolder
description: >
  Genera boilerplate completo para un endpoint REST en Next.js App Router.
  Usar SIEMPRE para crear endpoints nuevos. NUNCA crear manualmente.
allowed-tools: Bash(node *)
---

## Uso

```bash
node .claude/skills/endpoint-scaffolder/scaffold.js '{
  "resource": "customer",
  "module": "clients",
  "prismaModel": "Customer",
  "operations": ["list", "getById", "create", "update", "softDelete"],
  "auth": true,
  "fields": {
    "create": ["name", "email", "company", "phone", "notes"],
    "update": ["name", "email", "company", "phone", "notes", "status"]
  }
}'
```

## Archivos generados

```
src/app/api/v1/{resource-plural}/
  route.ts                    — GET (list) + POST (create)
  [id]/route.ts               — GET (byId) + PATCH (update) + DELETE (soft-delete)
src/services/{resource}.service.ts     — Lógica de negocio
src/repositories/{resource}.repository.ts — Queries Prisma
src/lib/validations/{resource}.ts      — Zod schemas
tests/integration/api/{resource-plural}.test.ts — Test base
```

## Patrones incluidos automáticamente

- Verificación de sesión NextAuth (si `auth: true`)
- Validación Zod en create/update
- Soft-delete (nunca DELETE físico)
- Filtrado `deletedAt: null` en todas las queries
- Paginación cursor-based en list
- Error handling con Pino logging
- Tipos TypeScript completos
- Comentarios en español
