---
name: naming-dictionary
description: >
  Fuente ÚNICA de verdad para nombres de entidades en OlmoDesign.
  Consultar SIEMPRE antes de crear entidades, modelos, tablas o rutas nuevas.
  Si la entidad no existe en dictionary.json, proponer nueva entrada para aprobación.
---

## Uso

1. Antes de crear cualquier entidad, leer `dictionary.json` en este directorio
2. Usar EXACTAMENTE los nombres definidos (tabla, clase, ruta, FK)
3. Si la entidad no existe, proponer nueva entrada siguiendo el formato existente
4. NUNCA usar sinónimos prohibidos — están listados por entidad

## Convenciones de naming (Next.js + Prisma + PostgreSQL)

- **Prisma model**: PascalCase singular → `Customer`, `PortfolioItem`
- **Tabla BD** (via `@@map()`): snake_case plural → `customers`, `portfolio_items`
- **Campos BD** (via `@map()`): snake_case → `created_at`, `deleted_at`
- **FK en Prisma**: camelCase → `customerId`
- **FK en BD** (via `@map()`): snake_case → `customer_id`
- **API route**: kebab-case plural → `/api/v1/portfolio-items`
- **Archivos service/repo**: kebab-case → `portfolio-item.service.ts`
- **Clases TS**: PascalCase → `PortfolioItemService`
- **Zod schemas**: camelCase + Schema → `portfolioItemCreateSchema`

## Consulta

```bash
cat .claude/skills/naming-dictionary/dictionary.json | jq '.entities["customer"]'
```
