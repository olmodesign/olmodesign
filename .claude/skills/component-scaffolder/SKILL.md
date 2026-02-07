---
name: component-scaffolder
description: >
  Genera componentes React con estructura estándar para OlmoDesign.
  Usar para crear componentes del panel o landing con convenciones consistentes.
allowed-tools: Bash(node *)
---

## Uso

```bash
node .claude/skills/component-scaffolder/scaffold.js '{
  "name": "CustomerCard",
  "zone": "dashboard",
  "type": "server",
  "props": [
    { "name": "customer", "type": "CustomerResponse" },
    { "name": "onEdit", "type": "(id: string) => void", "optional": true }
  ]
}'
```

## Parámetros

- `name` — PascalCase, nombre del componente
- `zone` — `dashboard` | `public` | `ui` (determina carpeta destino)
- `type` — `server` (default) | `client` (añade "use client")
- `props` — array de props con nombre, tipo y opcionalidad

## Output

```
src/components/{zone}/{Name}.tsx
```

## Convenciones aplicadas

- Server Components por defecto
- "use client" solo si `type: "client"`
- Props tipadas con interface exportada
- Tailwind CSS para estilos
- Comentarios en español
- Lucide React para iconos (nunca emojis)
