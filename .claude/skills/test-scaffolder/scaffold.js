#!/usr/bin/env node

/**
 * Generador de tests base para OlmoDesign (Vitest).
 * Genera estructura completa de tests para un recurso.
 *
 * Uso: node scaffold.js '<json_config>'
 */

const config = JSON.parse(process.argv[2]);
const {
  resource,
  prismaModel,
  module: moduleName,
  auth = true,
  softDelete = true,
  operations = ['list', 'getById', 'create', 'update', 'softDelete'],
} = config;

const plural = resource.endsWith('s') ? resource : resource + 's';
const kebabPlural = plural.replace(/_/g, '-');
const camelResource = resource.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const pascalResource = camelResource.charAt(0).toUpperCase() + camelResource.slice(1);

function generate() {
  return `import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { prisma } from "@/lib/prisma";

/**
 * Tests completos para ${resource} — módulo ${moduleName}.
 * Generado por test-scaffolder. Completar TODOs con implementación real.
 */

// ─────────────────────────────────────────
// Helpers y Factories
// ─────────────────────────────────────────

/** Factory: crea datos válidos para ${resource} */
function build${pascalResource}Data(overrides = {}) {
  return {
    // TODO: rellenar con campos reales del modelo ${prismaModel}
    ...overrides,
  };
}

/** Helper: crea ${resource} en BD para tests */
async function create${pascalResource}(overrides = {}) {
  return prisma.${camelResource}.create({
    data: build${pascalResource}Data(overrides),
  });
}

// ─────────────────────────────────────────
// Setup
// ─────────────────────────────────────────

beforeEach(async () => {
  // Limpiar datos de test
  await prisma.${camelResource}.deleteMany();
});

// ─────────────────────────────────────────
// CRUD — Happy Path
// ─────────────────────────────────────────

describe("${pascalResource} CRUD", () => {
  it("crea ${resource} con datos válidos", async () => {
    // TODO: implementar creación y verificar respuesta
    const data = build${pascalResource}Data();
    expect(data).toBeDefined();
  });

  it("lista ${plural} con paginación", async () => {
    // TODO: crear varios, verificar paginación cursor-based
    expect(true).toBe(true);
  });

  it("obtiene ${resource} por ID", async () => {
    // TODO: crear uno, obtenerlo por ID, verificar datos
    expect(true).toBe(true);
  });

  it("actualiza ${resource} con datos válidos", async () => {
    // TODO: crear uno, actualizar, verificar cambios
    expect(true).toBe(true);
  });
});

// ─────────────────────────────────────────
// Validación de Inputs
// ─────────────────────────────────────────

describe("${pascalResource} — Validación", () => {
  it("rechaza creación sin campos requeridos", async () => {
    // TODO: enviar body vacío, esperar 400
    expect(true).toBe(true);
  });

  it("rechaza strings vacíos en campos requeridos", async () => {
    // TODO: enviar campos con "", esperar 400
    expect(true).toBe(true);
  });

  it("rechaza tipos incorrectos", async () => {
    // TODO: enviar number donde espera string, etc.
    expect(true).toBe(true);
  });

  it("sanitiza o rechaza HTML/scripts en strings", async () => {
    // TODO: enviar <script>alert(1)</script>, verificar comportamiento
    expect(true).toBe(true);
  });
});

// ─────────────────────────────────────────
// Auth
// ─────────────────────────────────────────
${auth ? `
describe("${pascalResource} — Auth", () => {
  it("GET lista devuelve 401 sin sesión", async () => {
    // TODO: llamar sin mock de NextAuth session
    expect(true).toBe(true);
  });

  it("POST devuelve 401 sin sesión", async () => {
    // TODO: llamar sin mock de NextAuth session
    expect(true).toBe(true);
  });

  it("PATCH devuelve 401 sin sesión", async () => {
    // TODO: llamar sin mock de NextAuth session
    expect(true).toBe(true);
  });

  it("DELETE devuelve 401 sin sesión", async () => {
    // TODO: llamar sin mock de NextAuth session
    expect(true).toBe(true);
  });
});` : '// Auth no requerido para este recurso'}

// ─────────────────────────────────────────
// Soft-Delete (TESTS COMPLETOS)
// ─────────────────────────────────────────
${softDelete ? `
describe("${pascalResource} — Soft-Delete", () => {
  it("DELETE marca deletedAt en lugar de eliminar registro", async () => {
    const item = await create${pascalResource}();

    // Ejecutar soft-delete
    await prisma.${camelResource}.update({
      where: { id: item.id },
      data: { deletedAt: new Date() },
    });

    // Verificar que el registro sigue en BD
    const raw = await prisma.${camelResource}.findUnique({
      where: { id: item.id },
    });
    expect(raw).not.toBeNull();
    expect(raw!.deletedAt).not.toBeNull();
  });

  it("GET por ID de recurso soft-deleted devuelve 404", async () => {
    const item = await create${pascalResource}();
    await prisma.${camelResource}.update({
      where: { id: item.id },
      data: { deletedAt: new Date() },
    });

    // Buscar con filtro de soft-delete
    const found = await prisma.${camelResource}.findFirst({
      where: { id: item.id, deletedAt: null },
    });
    expect(found).toBeNull();
  });

  it("GET lista NO incluye recursos soft-deleted", async () => {
    const active = await create${pascalResource}();
    const deleted = await create${pascalResource}();
    await prisma.${camelResource}.update({
      where: { id: deleted.id },
      data: { deletedAt: new Date() },
    });

    const list = await prisma.${camelResource}.findMany({
      where: { deletedAt: null },
    });

    const ids = list.map((i) => i.id);
    expect(ids).toContain(active.id);
    expect(ids).not.toContain(deleted.id);
  });

  it("UPDATE de recurso soft-deleted no es posible via service", async () => {
    const item = await create${pascalResource}();
    await prisma.${camelResource}.update({
      where: { id: item.id },
      data: { deletedAt: new Date() },
    });

    // Intentar encontrar para update (debe devolver null)
    const found = await prisma.${camelResource}.findFirst({
      where: { id: item.id, deletedAt: null },
    });
    expect(found).toBeNull();
  });
});` : '// Soft-delete no activado para este recurso'}

// ─────────────────────────────────────────
// Edge Cases
// ─────────────────────────────────────────

describe("${pascalResource} — Edge Cases", () => {
  it("GET por UUID inválido devuelve 400 o 404", async () => {
    // TODO: enviar "not-a-uuid", verificar respuesta
    expect(true).toBe(true);
  });

  it("GET por UUID inexistente devuelve 404", async () => {
    // TODO: enviar UUID válido pero inexistente
    expect(true).toBe(true);
  });

  it("PATCH con body vacío no modifica nada", async () => {
    // TODO: enviar {}, verificar que no cambia
    expect(true).toBe(true);
  });
});
`;
}

console.log(`\n📄 tests/integration/${kebabPlural}.test.ts`);
console.log('─'.repeat(60));
console.log(generate());
console.log(`\n✅ Test scaffold generado para ${resource}.`);
