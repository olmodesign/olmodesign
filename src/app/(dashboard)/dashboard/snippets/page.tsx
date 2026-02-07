import { Code } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function SnippetsPage() {
  return (
    <ModulePlaceholder
      icon={Code}
      title="Módulo Snippets"
      description="Almacena y organiza fragmentos de código reutilizables."
    />
  )
}
