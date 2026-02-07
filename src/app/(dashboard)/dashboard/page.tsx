import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { LayoutDashboard } from 'lucide-react'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  return (
    <div>
      {/* Encabezado de bienvenida */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[var(--dashboard-foreground)] mb-2">
          Bienvenido al panel de OlmoDesign
        </h1>
        <p className="text-[var(--dashboard-foreground-muted)]">
          Hola, {session?.user?.name || 'usuario'}. Aquí podrás gestionar tus proyectos y herramientas.
        </p>
      </div>

      {/* Cards de resumen placeholder */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Clientes', value: '—' },
          { label: 'Proyectos', value: '—' },
          { label: 'Snippets', value: '—' },
          { label: 'Notas', value: '—' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[var(--sidebar-background)] rounded-lg p-4 border border-white/5"
          >
            <p className="text-sm text-[var(--dashboard-foreground-muted)] mb-1">
              {stat.label}
            </p>
            <p className="text-2xl font-semibold text-[var(--dashboard-foreground)]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Mensaje de desarrollo */}
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <LayoutDashboard
          size={48}
          className="text-[var(--magenta)] opacity-50 mb-4"
          strokeWidth={1.5}
        />
        <p className="text-[var(--dashboard-foreground-muted)]">
          El dashboard completo está en desarrollo
        </p>
      </div>
    </div>
  )
}
