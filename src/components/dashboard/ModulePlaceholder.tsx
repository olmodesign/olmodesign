import type { LucideIcon } from 'lucide-react'

interface ModulePlaceholderProps {
  icon: LucideIcon
  title: string
  description?: string
}

// Componente reutilizable para páginas de módulos en desarrollo
export function ModulePlaceholder({
  icon: Icon,
  title,
  description = 'Este módulo está en desarrollo',
}: ModulePlaceholderProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="mb-6">
        <Icon
          size={48}
          className="text-[var(--magenta)] opacity-50"
          strokeWidth={1.5}
        />
      </div>
      <h1 className="text-2xl font-semibold text-[var(--foreground)] mb-3">
        {title}
      </h1>
      <p className="text-[var(--foreground-muted)] max-w-md">
        {description}
      </p>
    </div>
  )
}
