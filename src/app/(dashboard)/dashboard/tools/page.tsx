import { Wrench } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function ToolsPage() {
  return (
    <ModulePlaceholder
      icon={Wrench}
      title="Herramientas"
      description="Accede a herramientas que facilitan tu flujo de trabajo como desarrollador."
    />
  )
}
