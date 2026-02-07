#!/usr/bin/env node

/**
 * Generador de migraciones Prisma para OlmoDesign.
 * Genera bloques Prisma, SQL de referencia y checklist de verificación.
 *
 * Uso: node generate.js '<json_config>'
 */

const config = JSON.parse(process.argv[2]);
const { action, model, table, changes = [], migration_name } = config;

const TYPE_MAP = {
  string: { prisma: 'String', sql: 'VARCHAR(255) NOT NULL' },
  string_nullable: { prisma: 'String?', sql: 'VARCHAR(255)' },
  text: { prisma: 'String @db.Text', sql: 'TEXT NOT NULL' },
  text_nullable: { prisma: 'String? @db.Text', sql: 'TEXT' },
  integer: { prisma: 'Int', sql: 'INTEGER NOT NULL' },
  integer_nullable: { prisma: 'Int?', sql: 'INTEGER' },
  decimal: { prisma: 'Decimal @db.Decimal(12, 2)', sql: 'NUMERIC(12,2) NOT NULL' },
  decimal_nullable: { prisma: 'Decimal? @db.Decimal(12, 2)', sql: 'NUMERIC(12,2)' },
  boolean: { prisma: 'Boolean @default(false)', sql: 'BOOLEAN NOT NULL DEFAULT false' },
  boolean_nullable: { prisma: 'Boolean?', sql: 'BOOLEAN' },
  datetime: { prisma: 'DateTime', sql: 'TIMESTAMPTZ NOT NULL' },
  datetime_nullable: { prisma: 'DateTime?', sql: 'TIMESTAMPTZ' },
  json: { prisma: 'Json @db.JsonB', sql: 'JSONB NOT NULL' },
  json_nullable: { prisma: 'Json? @db.JsonB', sql: 'JSONB' },
  uuid: { prisma: 'String', sql: 'UUID NOT NULL' },
  uuid_nullable: { prisma: 'String?', sql: 'UUID' },
};

function toCamelCase(str) {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function generateAddColumn() {
  const prismaLines = [];
  const sqlLines = [];

  for (const change of changes) {
    const typeInfo = TYPE_MAP[change.type] || TYPE_MAP['string_nullable'];
    const camelName = toCamelCase(change.column);
    const needsMap = change.column.includes('_');
    const mapStr = needsMap ? ` @map("${change.column}")` : '';

    prismaLines.push(`  ${camelName.padEnd(12)} ${typeInfo.prisma}${mapStr}`);
    sqlLines.push(`ALTER TABLE ${table} ADD COLUMN ${change.column} ${typeInfo.sql};`);
  }

  return { prismaLines, sqlLines };
}

function generateRemoveColumn() {
  const sqlLines = [];
  const backupLines = [];

  for (const change of changes) {
    backupLines.push(`-- Backup antes de eliminar: SELECT id, ${change.column} FROM ${table};`);
    sqlLines.push(`ALTER TABLE ${table} DROP COLUMN ${change.column};`);
  }

  return { prismaLines: [`  // ELIMINADOS: ${changes.map(c => c.column).join(', ')}`], sqlLines: [...backupLines, ...sqlLines] };
}

function generateAddIndex() {
  const sqlLines = [];
  const prismaLines = [];

  for (const change of changes) {
    const fields = Array.isArray(change.fields) ? change.fields : [change.column];
    const camelFields = fields.map(f => toCamelCase(f));
    const unique = change.unique ? 'UNIQUE ' : '';

    prismaLines.push(`  @@${change.unique ? 'unique' : 'index'}([${camelFields.join(', ')}])`);
    sqlLines.push(`CREATE ${unique}INDEX idx_${table}_${fields.join('_')} ON ${table}(${fields.join(', ')});`);
  }

  return { prismaLines, sqlLines };
}

function generateAddRelation() {
  const prismaLines = [];
  const sqlLines = [];

  for (const change of changes) {
    const fkCamel = toCamelCase(change.fk_column);
    const needsMap = change.fk_column.includes('_');
    const mapStr = needsMap ? ` @map("${change.fk_column}")` : '';

    prismaLines.push(`  ${fkCamel.padEnd(12)} String${mapStr}`);
    prismaLines.push(`  ${change.relation_name.padEnd(12)} ${change.ref_model} @relation(fields: [${fkCamel}], references: [id])`);

    sqlLines.push(`ALTER TABLE ${table} ADD COLUMN ${change.fk_column} UUID REFERENCES ${change.ref_table}(id);`);
    sqlLines.push(`CREATE INDEX idx_${table}_${change.fk_column} ON ${table}(${change.fk_column});`);
  }

  return { prismaLines, sqlLines };
}

// ─────────────────────────────────────────
// Ejecutar acción
// ─────────────────────────────────────────

const generators = {
  add_column: generateAddColumn,
  remove_column: generateRemoveColumn,
  add_index: generateAddIndex,
  add_relation: generateAddRelation,
};

const generator = generators[action];
if (!generator) {
  console.error(`❌ Acción desconocida: ${action}. Soportadas: ${Object.keys(generators).join(', ')}`);
  process.exit(1);
}

const { prismaLines, sqlLines } = generator();

// ─────────────────────────────────────────
// Output
// ─────────────────────────────────────────

console.log(`\n=== MIGRACIÓN: ${migration_name} ===`);
console.log(`Acción: ${action} en modelo ${model} (tabla: ${table})\n`);

console.log('── Cambios en Prisma schema ──');
console.log(`// Añadir al model ${model} en prisma/schema.prisma:`);
for (const line of prismaLines) {
  console.log(line);
}

console.log('\n── SQL de referencia ──');
console.log(`-- Migración: ${migration_name}`);
for (const line of sqlLines) {
  console.log(line);
}

console.log('\n── Comando Prisma ──');
console.log(`npx prisma migrate dev --name ${migration_name}`);

console.log('\n── Checklist de verificación ──');
console.log('[ ] Schema Prisma actualizado');
console.log('[ ] Migración ejecutada sin errores');
console.log('[ ] Tests existentes siguen pasando');
console.log('[ ] Nuevos campos reflejados en Zod schemas si aplica');
console.log('[ ] Repository queries actualizadas si aplica');
console.log('[ ] No hay downtime (migración retrocompatible)');
if (action === 'remove_column') {
  console.log('[ ] Backup de datos ejecutado ANTES de migrar');
}

console.log(`\n✅ Migración ${migration_name} documentada.`);
