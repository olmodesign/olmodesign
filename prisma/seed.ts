import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando seed de base de datos...')

  // Crear usuario admin
  const passwordHash = await bcrypt.hash('OlmoAdmin2025!', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@olmodesign.es' },
    update: {},
    create: {
      email: 'admin@olmodesign.es',
      name: 'Oscar',
      passwordHash,
    },
  })

  console.log(`Usuario admin creado: ${admin.email} (id: ${admin.id})`)
  console.log('Seed completado exitosamente')
}

main()
  .catch((e) => {
    console.error('Error durante seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
