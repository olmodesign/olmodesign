import { FolderKanban } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function ProjectsPage() {
  return (
    <ModulePlaceholder
      icon={FolderKanban}
      title="Módulo Proyectos"
      description="Organiza y da seguimiento a todos tus proyectos de desarrollo."
    />
  )
}
