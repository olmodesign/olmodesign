import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import { authOptions } from '@/lib/auth'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { LogoutButton } from '@/components/dashboard/LogoutButton'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  // Doble verificación de sesión (el middleware ya protege)
  if (!session?.user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-[var(--dashboard-background)]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[var(--sidebar-background)] border-b border-white/10 z-30">
        <div className="flex items-center justify-between h-full px-4 lg:pl-[276px]">
          {/* Logo (versión blanca para fondo oscuro) */}
          <div className="flex items-center">
            <Image
              src="/LOGO-OLMODESIGN-w.png"
              alt="OlmoDesign"
              width={100}
              height={25}
              priority
              className="hidden lg:block"
            />
          </div>

          {/* Usuario y logout */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--dashboard-foreground-muted)]">
              {session.user.name || session.user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar />

      {/* Contenido principal */}
      <main className="lg:pl-[260px] pt-16">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
