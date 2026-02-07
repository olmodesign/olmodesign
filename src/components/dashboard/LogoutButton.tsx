"use client"

import { signOut } from 'next-auth/react'
import { LogOut } from 'lucide-react'

export function LogoutButton() {
  const handleLogout = () => {
    signOut({ callbackUrl: '/login' })
  }

  return (
    <button
      onClick={handleLogout}
      className="p-2 rounded-lg text-[var(--dashboard-foreground-muted)] hover:text-[var(--dashboard-foreground)] hover:bg-white/5 transition-colors duration-200"
      aria-label="Cerrar sesión"
      title="Cerrar sesión"
    >
      <LogOut size={20} strokeWidth={1.5} />
    </button>
  )
}
