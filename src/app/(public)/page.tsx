import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "OlmoDesign | Próximamente",
  description:
    "Estamos trabajando en una nueva versión de OlmoDesign. Volvemos pronto con herramientas que facilitan tu trabajo como desarrollador.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "OlmoDesign",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="text-center max-w-xl mx-auto">
        {/* Logo */}
        <div className="animate-fade-in-up mb-12">
          <Image
            src="/LOGO-OLMODESIGN.png"
            alt="OlmoDesign"
            width={320}
            height={80}
            priority
            className="mx-auto"
          />
        </div>

        {/* Título principal */}
        <h1 className="animate-fade-in-up-delay-1 text-3xl md:text-4xl font-semibold text-[var(--foreground)] mb-6">
          Construyendo algo nuevo
        </h1>

        {/* Subtítulo */}
        <p className="animate-fade-in-up-delay-2 text-lg text-[var(--foreground-muted)] mb-16 leading-relaxed">
          Estamos trabajando en una nueva versión de OlmoDesign. Volvemos pronto
          con herramientas que facilitan tu trabajo como desarrollador.
        </p>

        {/* Enlace al login */}
        <div className="animate-fade-in-up-delay-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-[var(--magenta)] opacity-60 hover:opacity-100 transition-opacity duration-200"
          >
            Acceder al panel
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
