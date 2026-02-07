#!/usr/bin/env node

/**
 * Generador de schemas Prisma para OlmoDesign.
 * Genera modelo Prisma + SQL de referencia siguiendo las convenciones del proyecto.
 *
 * Uso: node generate.js '<json_config>'
 */

const config = JSON.parse(process.argv[2]);

const TYPE_MAP = {
  string: { prisma: 'String', sql: 'VARCHAR(255)' },
  string_nullable: { prisma: 'String?', sql: 'VARCHAR(255)' },
  text: { prisma: 'String', sql: 'TEXT', decorator: '@db.Text' },
  text_nullable: { prisma: 'String?', sql: 'TEXT', decorator: '@db.Text' },
  integer: { prisma: 'Int', sql: 'INTEGER' },
  integer_nullable: { prisma: 'Int?', sql: 'INTEGER' },
  decimal: { prisma: 'Decimal', sql: 'NUMERIC(12,2)', decorator: '@db.Decimal(12, 2)' },
  decimal_nullable: { prisma: 'Decimal?', sql: 'NUMERIC(12,2)', decorator: '@db.Decimal(12, 2)' },
  boolean: { prisma: 'Boolean', sql: 'BOOLEAN', default: '@default(false)' },
  boolean_nullable: { prisma: 'Boolean?', sql: 'BOOLEAN' },
  date: { prisma: 'DateTime', sql: 'DATE', decorator: '@db.Date' },
  date_nullable: { prisma: 'DateTime?', sql: 'DATE', decorator: '@db.Date' },
  timestamp: { prisma: 'DateTime', sql: 'TIMESTAMPTZ' },
  timestamp_nullable: { prisma: 'DateTime?', sql: 'TIMESTAMPTZ' },
  json: { prisma: 'Json', sql: 'JSONB', decorator: '@db.JsonB' },
  json_nullable: { prisma: 'Json?', sql: 'JSONB', decorator: '@db.JsonB' },
  uuid: { prisma: 'String', sql: 'UUID' },
  uuid_nullable: { prisma: 'String?', sql: 'UUID' },
  fk: { prisma: 'String', sql: 'UUID' },
};

function toSnakeCase(str) {
  return str.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
}

function toCamelCase(str) {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
}

function needsMap(fieldName) {
  return fieldName.includes('_');
}

function generatePrismaModel(config) {
  const lines = [];
  const { model, table, columns, relations, indexes } = config;

  // Enum definitions
  const enums = columns.filter(c => c.type === 'enum');
  for (const col of enums) {
    lines.push(`enum ${col.enum_name} {`);
    for (const val of col.values) {
      lines.push(`  ${val}`);
    }
    lines.push('}');
    lines.push('');
  }

  lines.push(`model ${model} {`);

  // PK
  lines.push('  id        String   @id @default(uuid())');
  lines.push('');

  // Columnas
  for (const col of columns) {
    const snakeName = col.name;
    const camelName = toCamelCase(snakeName);

    if (col.type === 'enum') {
      const mapStr = needsMap(snakeName) ? ` @map("${snakeName}")` : '';
      lines.push(`  ${camelName.padEnd(10)} ${col.enum_name}${mapStr}`);
    } else if (col.type === 'fk') {
      const refModel = col.references;
      const fieldName = camelName;
      const mapStr = needsMap(snakeName) ? ` @map("${snakeName}")` : '';
      lines.push(`  ${fieldName.padEnd(10)} String${mapStr}`);
      const relationName = refModel.charAt(0).toLowerCase() + refModel.slice(1);
      lines.push(`  ${relationName.padEnd(10)} ${refModel} @relation(fields: [${fieldName}], references: [id])`);
    } else {
      const typeInfo = TYPE_MAP[col.type] || TYPE_MAP['string'];
      const parts = [`  ${camelName.padEnd(10)} ${typeInfo.prisma}`];
      if (typeInfo.decorator) parts.push(typeInfo.decorator);
      if (typeInfo.default && !col.default) parts.push(typeInfo.default);
      if (col.default !== undefined) parts.push(`@default(${col.default})`);
      if (col.unique) parts.push('@unique');
      if (needsMap(snakeName)) parts.push(`@map("${snakeName}")`);
      lines.push(parts.join(' '));
    }
  }

  // Relaciones inversas
  if (relations) {
    lines.push('');
    for (const rel of relations) {
      if (rel.type === 'one_to_many') {
        const fieldName = rel.model.charAt(0).toLowerCase() + rel.model.slice(1) + 's';
        lines.push(`  ${fieldName.padEnd(10)} ${rel.model}[]`);
      }
    }
  }

  // Timestamps + soft-delete
  lines.push('');
  lines.push('  createdAt  DateTime  @default(now()) @map("created_at")');
  lines.push('  updatedAt  DateTime  @updatedAt @map("updated_at")');
  lines.push('  deletedAt  DateTime? @map("deleted_at")');

  // Table mapping
  lines.push('');
  lines.push(`  @@map("${table}")`);

  // Indexes
  if (indexes) {
    for (const idx of indexes) {
      const fields = idx.fields.map(f => toCamelCase(f)).join(', ');
      if (idx.unique) {
        lines.push(`  @@unique([${fields}])`);
      } else {
        lines.push(`  @@index([${fields}])`);
      }
    }
  }

  // Índice en deletedAt para filtrado eficiente
  lines.push('  @@index([deletedAt])');

  lines.push('}');

  return lines.join('\n');
}

function generateSQL(config) {
  const lines = [];
  const { model, table, columns } = config;

  lines.push(`-- Tabla: ${table} (modelo Prisma: ${model})`);
  lines.push(`-- Generado automáticamente por schema-generator`);
  lines.push('');
  lines.push(`CREATE TABLE ${table} (`);

  const sqlLines = [];
  sqlLines.push('  id UUID PRIMARY KEY DEFAULT gen_random_uuid()');

  for (const col of columns) {
    if (col.type === 'fk') {
      sqlLines.push(`  ${col.name} UUID NOT NULL REFERENCES ${col.ref_table}(id)`);
    } else if (col.type === 'enum') {
      const values = col.values.map(v => `'${v}'`).join(', ');
      const nullable = col.type.includes('nullable') ? '' : ' NOT NULL';
      sqlLines.push(`  ${col.name} VARCHAR(50)${nullable} CHECK (${col.name} IN (${values}))`);
    } else {
      const typeInfo = TYPE_MAP[col.type] || TYPE_MAP['string'];
      const nullable = col.type.includes('nullable') ? '' : ' NOT NULL';
      sqlLines.push(`  ${col.name} ${typeInfo.sql}${nullable}`);
    }
  }

  sqlLines.push('  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()');
  sqlLines.push('  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()');
  sqlLines.push('  deleted_at TIMESTAMPTZ');

  lines.push(sqlLines.join(',\n'));
  lines.push(');');
  lines.push('');
  lines.push(`CREATE INDEX idx_${table}_deleted_at ON ${table}(deleted_at);`);

  if (config.indexes) {
    for (const idx of config.indexes) {
      const fields = idx.fields.join(', ');
      const uniqueStr = idx.unique ? 'UNIQUE ' : '';
      lines.push(`CREATE ${uniqueStr}INDEX idx_${table}_${idx.fields.join('_')} ON ${table}(${fields});`);
    }
  }

  // Trigger updated_at
  lines.push('');
  lines.push(`-- Trigger para updated_at`);
  lines.push(`CREATE OR REPLACE FUNCTION update_${table}_updated_at()`);
  lines.push('RETURNS TRIGGER AS $$');
  lines.push('BEGIN');
  lines.push('  NEW.updated_at = NOW();');
  lines.push('  RETURN NEW;');
  lines.push('END;');
  lines.push('$$ LANGUAGE plpgsql;');
  lines.push('');
  lines.push(`CREATE TRIGGER trg_${table}_updated_at`);
  lines.push(`  BEFORE UPDATE ON ${table}`);
  lines.push('  FOR EACH ROW');
  lines.push(`  EXECUTE FUNCTION update_${table}_updated_at();`);

  return lines.join('\n');
}

// Generar output
console.log('=== PRISMA MODEL ===\n');
console.log(generatePrismaModel(config));
console.log('\n=== SQL (REFERENCIA) ===\n');
console.log(generateSQL(config));
