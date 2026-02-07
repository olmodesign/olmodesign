import { Bot } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function AgentBuilderPage() {
  return (
    <ModulePlaceholder
      icon={Bot}
      title="Agent Builder"
      description="Genera configuraciones de sistemas multi-agente para Claude Code. Esta herramienta está actualmente en desarrollo activo."
    />
  )
}
