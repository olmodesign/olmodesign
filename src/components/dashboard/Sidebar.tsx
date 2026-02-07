"use client"

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Code,
  StickyNote,
  Bot,
  Wrench,
  Menu,
  X,
} from 'lucide-react'

// Definición de items de navegación
const NAV_ITEMS = {
  gestion: [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/customers', icon: Users, label: 'Clientes' },
    { href: '/dashboard/projects', icon: FolderKanban, label: 'Proyectos' },
    { href: '/dashboard/snippets', icon: Code, label: 'Snippets' },
    { href: '/dashboard/notes', icon: StickyNote, label: 'Notas' },
  ],
  herramientas: [
    { href: '/dashboard/tools', icon: Wrench, label: 'Herramientas' },
    {
      href: '/dashboard/tools/agent-builder',
      icon: Bot,
      label: 'Agent Builder',
      badge: 'En desarrollo',
    },
  ],
} as const

interface NavItemProps {
  href: string
  icon: typeof LayoutDashboard
  label: string
  badge?: string
  isActive: boolean
  onClick?: () => void
}

function NavItem({ href, icon: Icon, label, badge, isActive, onClick }: NavItemProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`
        flex items-center gap-3 px-3 py-2.5 rounded-lg
        transition-colors duration-200 cursor-pointer
        ${isActive
          ? 'bg-[var(--magenta)]/20 text-[var(--magenta)]'
          : 'text-[var(--sidebar-foreground)] hover:bg-white/5'
        }
      `}
    >
      <Icon size={20} strokeWidth={1.5} />
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--magenta)]/20 text-[var(--magenta)]">
          {badge}
        </span>
      )}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  // Verificar si una ruta está activa (exacta o es padre)
  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  const closeSidebar = () => setIsOpen(false)

  const sidebarContent = (
    <nav className="flex flex-col h-full">
      {/* Sección Gestión */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-[var(--sidebar-foreground-muted)] uppercase tracking-wider px-3 mb-2">
          Gestión
        </h3>
        <div className="space-y-1">
          {NAV_ITEMS.gestion.map((item) => (
            <NavItem
              key={item.href}
              {...item}
              isActive={isActive(item.href)}
              onClick={closeSidebar}
            />
          ))}
        </div>
      </div>

      {/* Separador */}
      <div className="h-px bg-white/10 mx-3 mb-6" />

      {/* Sección Herramientas */}
      <div>
        <h3 className="text-xs font-semibold text-[var(--sidebar-foreground-muted)] uppercase tracking-wider px-3 mb-2">
          Herramientas
        </h3>
        <div className="space-y-1">
          {NAV_ITEMS.herramientas.map((item) => (
            <NavItem
              key={item.href}
              {...item}
              isActive={isActive(item.href)}
              onClick={closeSidebar}
            />
          ))}
        </div>
      </div>
    </nav>
  )

  return (
    <>
      {/* Botón hamburguesa móvil */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-[var(--sidebar-background)] text-[var(--sidebar-foreground)]"
        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay móvil */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Sidebar móvil */}
      <aside
        className={`
          lg:hidden fixed inset-y-0 left-0 z-40 w-64
          bg-[var(--sidebar-background)] p-4 pt-16
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {sidebarContent}
      </aside>

      {/* Sidebar desktop */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[260px] bg-[var(--sidebar-background)] p-4 pt-20">
        {sidebarContent}
      </aside>
    </>
  )
}
