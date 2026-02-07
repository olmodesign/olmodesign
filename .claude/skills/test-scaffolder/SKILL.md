---
name: test-scaffolder
description: >
  Genera estructura base de tests para un recurso en OlmoDesign.
  El subagente tester lo usa como punto de partida.
allowed-tools: Bash(node *)
---

## Uso

```bash
node .claude/skills/test-scaffolder/scaffold.js '{
  "resource": "customer",
  "prismaModel": "Customer",
  "module": "clients",
  "auth": true,
  "softDelete": true,
  "operations": ["list", "getById", "create", "update", "softDelete"]
}'
```

## Output

Genera archivo de test en `tests/` con:
- Setup/fixtures con factories
- Happy path CRUD (esqueleto)
- Validación de inputs (esqueleto)
- Auth tests (esqueleto)
- Soft-delete tests (COMPLETOS, no esqueleto)
- Helpers reutilizables
