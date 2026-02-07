# OlmoDesign

## Principios operativos

### Planificación
- Para CUALQUIER tarea no trivial (>3 pasos o decisiones de arquitectura):
  planificar ANTES de implementar.
- Delegar al subagente `architect` toda decisión de diseño.
- Si hay ambigüedad: PARAR y preguntar. No asumir.

### Ejecución
- Seguir el plan aprobado al pie de la letra.
- Antes de escribir código nuevo: leer código existente del mismo tipo
  (Grep, Glob, Read). NUNCA generar sin contexto.
- Si el código parece hacky: reformular desde cero.
- Impacto mínimo: cambios tocan solo lo estrictamente necesario.

### Verificación
- NUNCA marcar tarea como completa sin:
  - Tests pasando
  - Review del subagente `reviewer` sin hallazgos CRITICAL
  - Evidencia concreta de que funciona
- Preguntarse: "¿Esto pasaría un code review en producción?"

### Corrección de errores
- Ante error: analizar causa raíz inmediatamente.
- Prohibidos parches temporales.
- Después de corregir: re-verificar con tests.

---

## Proyecto

### Descripción
Web personal de desarrollador (OlmoDesign) con dos zonas:
- **Landing page pública**: portfolio, información de servicios, formulario de contacto. SEO optimizado.
- **Panel de control privado**: dashboard interno con módulos de herramientas progresivos para facilitar la elaboración de proyectos propios. Acceso protegido con NextAuth.js.

Primer módulo planificado: **Agent Builder** — interfaz para generar configuraciones de sistemas multi-agente para Claude Code.

### Stack
- **Framework**: Next.js 14+ (App Router) con TypeScript
- **Base de datos**: PostgreSQL
- **ORM**: Prisma
- **Autenticación**: NextAuth.js (sessions + providers)
- **Frontend**: React 18+ con Tailwind CSS
- **Deploy**: Docker Compose + Traefik (reverse proxy compartido)
- **Dominio**: olmodesign.es (SSL via Let's Encrypt en Traefik)
- **Tests**: Vitest + Testing Library
- **Logging**: Pino (structured logging)
- **CI/CD**: GitHub Actions
- **Package manager**: pnpm

### Estructura del proyecto
```
olmodesign/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (public)/                 # Grupo: landing pública
│   │   │   ├── page.tsx              # Home / landing
│   │   │   ├── portfolio/page.tsx
│   │   │   └── contact/page.tsx
│   │   ├── (dashboard)/              # Grupo: panel privado (protegido)
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── projects/
│   │   │   ├── customers/
│   │   │   ├── snippets/
│   │   │   ├── notes/
│   │   │   └── tools/
│   │   │       └── agent-builder/
│   │   ├── api/
│   │   │   ├── v1/                   # API routes versionadas
│   │   │   │   ├── portfolio-items/
│   │   │   │   ├── contact-requests/
│   │   │   │   ├── customers/
│   │   │   │   ├── projects/
│   │   │   │   ├── snippets/
│   │   │   │   ├── notes/
│   │   │   │   └── agent-configs/
│   │   │   └── auth/[...nextauth]/   # NextAuth handler
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                       # Componentes base reutilizables
│   │   ├── public/                   # Componentes de la landing
│   │   └── dashboard/                # Componentes del panel
│   ├── lib/
│   │   ├── prisma.ts                 # Prisma client singleton
│   │   ├── auth.ts                   # NextAuth config
│   │   ├── logger.ts                 # Pino config
│   │   └── validations/              # Zod schemas
│   ├── services/                     # Lógica de negocio
│   │   ├── portfolio-item.service.ts
│   │   ├── contact-request.service.ts
│   │   ├── customer.service.ts
│   │   ├── project.service.ts
│   │   ├── snippet.service.ts
│   │   ├── note.service.ts
│   │   └── agent-config.service.ts
│   ├── repositories/                 # Acceso a datos (Prisma)
│   │   ├── portfolio-item.repository.ts
│   │   ├── contact-request.repository.ts
│   │   ├── customer.repository.ts
│   │   ├── project.repository.ts
│   │   ├── snippet.repository.ts
│   │   ├── note.repository.ts
│   │   └── agent-config.repository.ts
│   └── types/                        # Tipos compartidos
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── helpers/
├── public/                           # Assets estáticos
├── docker-compose.yml
├── Dockerfile
├── .github/workflows/
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
└── tsconfig.json
```

### Módulos existentes

| Módulo | Entidades | Estado |
|--------|-----------|--------|
| `public` | portfolio_item, contact_request | planificado |
| `clients` | customer, project | planificado |
| `tools-core` | tool_module, snippet, note | planificado |
| `agent-builder` | agent_config | desarrollo |
| `file-tools` | file_conversion | planificado |
| `devops` | deployment_log | planificado |

---

## Convenciones OBLIGATORIAS

### Naming (fuente de verdad: skill naming-dictionary)
- **Tablas BD (Prisma model)**: PascalCase singular → `Customer`, `OrderLine`
- **Campos BD**: snake_case en `@map()` → `created_at`, `deleted_at`
- **FK**: `{entity}Id` en Prisma, `{entity}_id` en BD con `@map()`
- **Clases/tipos TS**: PascalCase singular → `Customer`, `PortfolioItem`
- **Validaciones Zod**: `{resource}CreateSchema`, `{resource}UpdateSchema`
- **Services**: `{resource}.service.ts` → `export class CustomerService`
- **Repositories**: `{resource}.repository.ts` → `export class CustomerRepository`
- **API Routes**: `/api/v1/{resource-plural}` → `/api/v1/customers`
- **Componentes React**: PascalCase → `CustomerList.tsx`, `ProjectCard.tsx`
- **Archivos**: kebab-case → `customer.service.ts`, `portfolio-item.repository.ts`
- **Variables/funciones**: camelCase → `getCustomerById`, `createProject`
- **Constantes**: UPPER_SNAKE_CASE → `MAX_FILE_SIZE`, `DEFAULT_PAGE_SIZE`
- **Idioma del código**: inglés
- **Idioma de comentarios y docs**: español

### Patrones obligatorios
- **Capas**: API route handler → service → repository → Prisma
  - Route handlers: solo parseo de request, validación con Zod, y llamada al service
  - Services: toda la lógica de negocio
  - Repositories: solo queries Prisma, sin lógica
- **Auth**: todo endpoint bajo `(dashboard)` y `/api/v1/*` (excepto contact-requests POST) requiere sesión NextAuth
- **Soft-delete**: usar `deleted_at` (DateTime?) en toda entidad. Filtrar con `where: { deletedAt: null }` en repositories.
- **Validación**: Zod en toda entrada. NUNCA confiar en datos del cliente.
- **Timestamps**: `created_at` y `updated_at` en toda tabla.
- **IDs**: UUID v4 como PK (`@default(uuid())`).
- **Errores**: NextResponse con status code + `{ error: string, code: string }`. Logging con Pino.
- **Paginación**: cursor-based por defecto. `{ data: T[], nextCursor: string | null }`.
- **Server Components** por defecto. Client Components solo cuando se necesite interactividad.

### Anti-patrones PROHIBIDOS
- Lógica de negocio en route handlers (va en services)
- Lógica de negocio en componentes React (va en services/hooks)
- Acceso directo a Prisma fuera de repositories
- `any` en TypeScript — siempre tipar explícitamente
- `DELETE` físico — siempre soft-delete via `deletedAt`
- Hardcodear secrets, URLs o config — usar variables de entorno
- `try/catch` genérico sin logging del error real
- SQL crudo fuera de la capa de repositories
- Imports circulares entre módulos
- `console.log` — usar Pino siempre
- Componentes sin `key` en listas
- `useEffect` para lógica que puede ir en Server Components
- Fetch en cliente cuando se puede hacer en servidor

---

## Subagentes y Skills

### Subagentes (cuándo usar cada uno)
- `architect` → ANTES de diseñar cualquier módulo, tabla o endpoint nuevo
- `reviewer` → DESPUÉS de implementar código, ANTES de considerar completo
- `tester` → Para generar tests
- `ux-copy` → Para componentes UI, microcopy y textos de interfaz
- `marketing` → Para landing pages, SEO, copy comercial

### Skills internas (generadas con el proyecto)
- `naming-dictionary` → Consultar SIEMPRE antes de crear entidades
- `schema-generator` → Para TODA tabla nueva. NUNCA escribir schema manual.
- `endpoint-scaffolder` → Para TODO endpoint nuevo. NUNCA crear boilerplate manual.
- `test-scaffolder` → Para generar estructura base de tests
- `docker-scaffolder` → Para generar Dockerfiles y docker-compose configs
- `component-scaffolder` → Para generar componentes React con estructura estándar
- `migration-generator` → Para generar migraciones Prisma con convenciones

### Skills externas (instalar con npx)
```bash
# UI/UX design intelligence — paletas, tipografía, estilos, guidelines
npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max

# SEO audit — auditoría técnica y on-page
npx skills add https://github.com/coreyhaines31/marketingskills --skill seo-audit
```

### Flujo estándar para feature nueva
1. `architect` diseña (schema + API contracts)
2. Usuario aprueba el diseño
3. Skills generan scaffolding (determinista)
4. Claude Code implementa lógica de negocio
5. `tester` genera tests
6. `reviewer` revisa código
7. Correcciones si hay hallazgos CRITICAL/HIGH

---

## Lecciones aprendidas
(Actualizar cuando se descubran patrones o errores recurrentes. Máximo 20 líneas.)

---

## Infraestructura y Deploy

### Dominio y red
- **Dominio**: olmodesign.es (reemplaza WordPress existente)
- **SSL**: Let's Encrypt automático via Traefik
- **Reverse proxy**: Traefik (servicio compartido, ya desplegado)
- **Red Docker**: `traefik-public` (red externa compartida)

### Comandos de deploy
```bash
# Desarrollo local (sin Traefik, puerto 3000 directo)
docker compose up -d

# Producción (con Traefik + SSL)
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Ver logs
docker compose logs -f app

# Ejecutar migraciones en producción
docker compose exec app npx prisma migrate deploy
```

### Variables de entorno requeridas (producción)
```
DATABASE_URL=postgresql://olmodesign:xxx@db:5432/olmodesign_prod
NEXTAUTH_URL=https://olmodesign.es
NEXTAUTH_SECRET=<generar con: openssl rand -base64 32>
POSTGRES_USER=olmodesign
POSTGRES_PASSWORD=<password seguro>
POSTGRES_DB=olmodesign_prod
```

### Migración desde WordPress
1. Apagar contenedor WordPress actual
2. Verificar que Traefik libera el dominio olmodesign.es
3. Levantar stack Next.js con docker-compose.prod.yml
4. Traefik detecta labels automáticamente y routea el dominio
5. SSL se renueva automáticamente
