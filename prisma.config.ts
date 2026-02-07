import path from 'node:path'
import type { PrismaConfig } from 'prisma'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: path.join(__dirname, 'prisma', 'schema.prisma'),
} satisfies PrismaConfig)
