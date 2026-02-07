#!/usr/bin/env node

/**
 * Generador de endpoints REST para OlmoDesign (Next.js App Router).
 * Genera route handlers, services, repositories, validaciones Zod y tests base.
 *
 * Uso: node scaffold.js '<json_config>'
 */

const fs = require('fs');
const path = require('path');

const config = JSON.parse(process.argv[2]);
const {
  resource,
  module: moduleName,
  prismaModel,
  operations = ['list', 'getById', 'create', 'update', 'softDelete'],
  auth = true,
  fields = {},
} = config;

const plural = resource.endsWith('s') ? resource : resource + 's';
const kebabPlural = plural.replace(/_/g, '-');
const camelResource = resource.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const pascalResource = camelResource.charAt(0).toUpperCase() + camelResource.slice(1);
const serviceName = `${pascalResource}Service`;
const repoName = `${pascalResource}Repository`;

// ─────────────────────────────────────────
// Generador: API Route (list + create)
// ─────────────────────────────────────────
function generateRouteList() {
  const authImport = auth
    ? `import { getServerSession } from "next-auth";\nimport { authOptions } from "@/lib/auth";`
    : '';
  const authCheck = auth
    ? `
  // Verificar autenticación
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado", code: "UNAUTHORIZED" }, { status: 401 });
  }`
    : '';

  return `import { NextRequest, NextResponse } from "next/server";
${authImport}
import { ${serviceName} } from "@/services/${resource.replace(/_/g, '-')}.service";
import { ${camelResource}CreateSchema } from "@/lib/validations/${resource.replace(/_/g, '-')}";
import { logger } from "@/lib/logger";

const service = new ${serviceName}();

/**
 * GET /api/v1/${kebabPlural}
 * Lista ${plural} con paginación cursor-based.
 */
export async function GET(request: NextRequest) {
  try {${authCheck}

    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor") ?? undefined;
    const limit = Math.min(Number(searchParams.get("limit") ?? 20), 100);

    const result = await service.list({ cursor, limit });
    return NextResponse.json(result);
  } catch (error) {
    logger.error({ error, resource: "${resource}" }, "Error al listar ${plural}");
    return NextResponse.json(
      { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/v1/${kebabPlural}
 * Crea un nuevo ${resource}.
 */
export async function POST(request: NextRequest) {
  try {${authCheck}

    const body = await request.json();
    const parsed = ${camelResource}CreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await service.create(parsed.data);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    logger.error({ error, resource: "${resource}" }, "Error al crear ${resource}");
    return NextResponse.json(
      { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
`;
}

// ─────────────────────────────────────────
// Generador: API Route ([id])
// ─────────────────────────────────────────
function generateRouteById() {
  const authImport = auth
    ? `import { getServerSession } from "next-auth";\nimport { authOptions } from "@/lib/auth";`
    : '';
  const authCheck = auth
    ? `
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado", code: "UNAUTHORIZED" }, { status: 401 });
  }`
    : '';

  return `import { NextRequest, NextResponse } from "next/server";
${authImport}
import { ${serviceName} } from "@/services/${resource.replace(/_/g, '-')}.service";
import { ${camelResource}UpdateSchema } from "@/lib/validations/${resource.replace(/_/g, '-')}";
import { logger } from "@/lib/logger";

const service = new ${serviceName}();

interface Params {
  params: { id: string };
}

/**
 * GET /api/v1/${kebabPlural}/[id]
 * Obtiene un ${resource} por ID.
 */
export async function GET(request: NextRequest, { params }: Params) {
  try {${authCheck}

    const item = await service.getById(params.id);
    if (!item) {
      return NextResponse.json(
        { error: "${pascalResource} no encontrado", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: item });
  } catch (error) {
    logger.error({ error, id: params.id, resource: "${resource}" }, "Error al obtener ${resource}");
    return NextResponse.json(
      { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/v1/${kebabPlural}/[id]
 * Actualiza un ${resource}.
 */
export async function PATCH(request: NextRequest, { params }: Params) {
  try {${authCheck}

    const body = await request.json();
    const parsed = ${camelResource}UpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await service.update(params.id, parsed.data);
    if (!updated) {
      return NextResponse.json(
        { error: "${pascalResource} no encontrado", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: updated });
  } catch (error) {
    logger.error({ error, id: params.id, resource: "${resource}" }, "Error al actualizar ${resource}");
    return NextResponse.json(
      { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/v1/${kebabPlural}/[id]
 * Soft-delete de un ${resource} (marca deletedAt).
 */
export async function DELETE(request: NextRequest, { params }: Params) {
  try {${authCheck}

    const deleted = await service.softDelete(params.id);
    if (!deleted) {
      return NextResponse.json(
        { error: "${pascalResource} no encontrado", code: "NOT_FOUND" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: { id: params.id, deleted: true } });
  } catch (error) {
    logger.error({ error, id: params.id, resource: "${resource}" }, "Error al eliminar ${resource}");
    return NextResponse.json(
      { error: "Error interno del servidor", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
`;
}

// ─────────────────────────────────────────
// Generador: Service
// ─────────────────────────────────────────
function generateService() {
  return `import { ${repoName} } from "@/repositories/${resource.replace(/_/g, '-')}.repository";
import { logger } from "@/lib/logger";
import type { ${prismaModel} } from "@prisma/client";

/**
 * Servicio de ${resource} — lógica de negocio.
 * Toda la lógica va aquí, nunca en route handlers.
 */
export class ${serviceName} {
  private repository: ${repoName};

  constructor() {
    this.repository = new ${repoName}();
  }

  /** Lista ${plural} con paginación cursor-based */
  async list(params: { cursor?: string; limit: number }) {
    const { cursor, limit } = params;
    const items = await this.repository.findMany({ cursor, limit: limit + 1 });

    const hasMore = items.length > limit;
    const data = hasMore ? items.slice(0, limit) : items;
    const nextCursor = hasMore ? data[data.length - 1].id : null;

    return { data, nextCursor };
  }

  /** Obtiene un ${resource} por ID (excluye soft-deleted) */
  async getById(id: string): Promise<${prismaModel} | null> {
    return this.repository.findById(id);
  }

  /** Crea un nuevo ${resource} */
  async create(data: Omit<${prismaModel}, "id" | "createdAt" | "updatedAt" | "deletedAt">) {
    // TODO: implementar validaciones de negocio adicionales
    return this.repository.create(data);
  }

  /** Actualiza un ${resource} existente */
  async update(id: string, data: Partial<${prismaModel}>) {
    const existing = await this.repository.findById(id);
    if (!existing) return null;

    // TODO: implementar validaciones de negocio adicionales
    return this.repository.update(id, data);
  }

  /** Soft-delete: marca deletedAt en vez de eliminar */
  async softDelete(id: string): Promise<${prismaModel} | null> {
    const existing = await this.repository.findById(id);
    if (!existing) return null;

    return this.repository.softDelete(id);
  }
}
`;
}

// ─────────────────────────────────────────
// Generador: Repository
// ─────────────────────────────────────────
function generateRepository() {
  return `import { prisma } from "@/lib/prisma";
import type { ${prismaModel}, Prisma } from "@prisma/client";

/**
 * Repositorio de ${resource} — acceso a datos via Prisma.
 * Solo queries aquí, sin lógica de negocio.
 */
export class ${repoName} {
  /** Busca múltiples registros con paginación cursor-based */
  async findMany(params: { cursor?: string; limit: number }): Promise<${prismaModel}[]> {
    const { cursor, limit } = params;

    return prisma.${camelResource}.findMany({
      where: { deletedAt: null },
      take: limit,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: "desc" },
    });
  }

  /** Busca por ID (excluye soft-deleted) */
  async findById(id: string): Promise<${prismaModel} | null> {
    return prisma.${camelResource}.findFirst({
      where: { id, deletedAt: null },
    });
  }

  /** Crea un nuevo registro */
  async create(data: Prisma.${prismaModel}CreateInput): Promise<${prismaModel}> {
    return prisma.${camelResource}.create({ data });
  }

  /** Actualiza un registro */
  async update(id: string, data: Prisma.${prismaModel}UpdateInput): Promise<${prismaModel}> {
    return prisma.${camelResource}.update({
      where: { id },
      data,
    });
  }

  /** Soft-delete: marca deletedAt */
  async softDelete(id: string): Promise<${prismaModel}> {
    return prisma.${camelResource}.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
`;
}

// ─────────────────────────────────────────
// Generador: Zod Validations
// ─────────────────────────────────────────
function generateValidations() {
  const createFields = (fields.create || [])
    .map((f) => `  ${f}: z.string().min(1, "${f} es obligatorio"),`)
    .join('\n');

  const updateFields = (fields.update || fields.create || [])
    .map((f) => `  ${f}: z.string().optional(),`)
    .join('\n');

  return `import { z } from "zod";

/**
 * Schemas de validación Zod para ${resource}.
 * Usados en route handlers para validar request body.
 */

export const ${camelResource}CreateSchema = z.object({
${createFields}
});

export const ${camelResource}UpdateSchema = z.object({
${updateFields}
});

export type ${pascalResource}CreateInput = z.infer<typeof ${camelResource}CreateSchema>;
export type ${pascalResource}UpdateInput = z.infer<typeof ${camelResource}UpdateSchema>;
`;
}

// ─────────────────────────────────────────
// Generador: Test base
// ─────────────────────────────────────────
function generateTest() {
  return `import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * Tests de integración para /api/v1/${kebabPlural}
 * Generado por endpoint-scaffolder — completar con lógica real.
 */

describe("/api/v1/${kebabPlural}", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/v1/${kebabPlural}", () => {
    it("devuelve lista paginada con datos válidos", async () => {
      // TODO: implementar con mock de Prisma y NextRequest
      expect(true).toBe(true);
    });

    it("devuelve 401 sin sesión activa", async () => {
      // TODO: implementar sin mock de NextAuth session
      expect(true).toBe(true);
    });
  });

  describe("POST /api/v1/${kebabPlural}", () => {
    it("crea ${resource} con datos válidos → 201", async () => {
      // TODO: implementar
      expect(true).toBe(true);
    });

    it("rechaza datos inválidos → 400", async () => {
      // TODO: implementar con body vacío o inválido
      expect(true).toBe(true);
    });
  });

  describe("GET /api/v1/${kebabPlural}/[id]", () => {
    it("devuelve ${resource} existente", async () => {
      // TODO: implementar
      expect(true).toBe(true);
    });

    it("devuelve 404 para ID inexistente", async () => {
      // TODO: implementar
      expect(true).toBe(true);
    });

    it("devuelve 404 para ${resource} soft-deleted", async () => {
      // TODO: implementar — verificar que no se filtra deletedAt
      expect(true).toBe(true);
    });
  });

  describe("PATCH /api/v1/${kebabPlural}/[id]", () => {
    it("actualiza ${resource} con datos válidos", async () => {
      // TODO: implementar
      expect(true).toBe(true);
    });
  });

  describe("DELETE /api/v1/${kebabPlural}/[id]", () => {
    it("soft-delete marca deletedAt (no elimina)", async () => {
      // TODO: implementar y verificar que deletedAt tiene valor
      expect(true).toBe(true);
    });
  });
});
`;
}

// ─────────────────────────────────────────
// Output
// ─────────────────────────────────────────
const kebabResource = resource.replace(/_/g, '-');

const files = {
  [`src/app/api/v1/${kebabPlural}/route.ts`]: generateRouteList(),
  [`src/app/api/v1/${kebabPlural}/[id]/route.ts`]: generateRouteById(),
  [`src/services/${kebabResource}.service.ts`]: generateService(),
  [`src/repositories/${kebabResource}.repository.ts`]: generateRepository(),
  [`src/lib/validations/${kebabResource}.ts`]: generateValidations(),
  [`tests/integration/api/${kebabPlural}.test.ts`]: generateTest(),
};

console.log(`\n📁 Archivos generados para recurso: ${resource}\n`);
for (const [filePath, content] of Object.entries(files)) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`📄 ${filePath}`);
  console.log('─'.repeat(60));
  console.log(content);
}

console.log(`\n✅ Scaffolding completo para ${resource}. ${Object.keys(files).length} archivos generados.`);
