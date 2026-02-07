import { Users } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function CustomersPage() {
  return (
    <ModulePlaceholder
      icon={Users}
      title="Módulo Clientes"
      description="Gestiona tu cartera de clientes, contactos y relaciones comerciales."
    />
  )
}
