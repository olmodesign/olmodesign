import { StickyNote } from 'lucide-react'
import { ModulePlaceholder } from '@/components/dashboard/ModulePlaceholder'

export default function NotesPage() {
  return (
    <ModulePlaceholder
      icon={StickyNote}
      title="Módulo Notas"
      description="Captura ideas, documentación y notas de trabajo."
    />
  )
}
