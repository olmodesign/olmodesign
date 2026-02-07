"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

// Microcopy centralizado
const COPY = {
  title: "Acceso al panel",
  emailLabel: "Email",
  emailPlaceholder: "tu@email.com",
  passwordLabel: "Contraseña",
  passwordPlaceholder: "••••••••",
  submitButton: "Iniciar sesión",
  submitting: "Verificando credenciales...",
  backToHome: "← Volver al inicio",
  errors: {
    invalidCredentials:
      "El email o la contraseña son incorrectos. Verifica tus datos.",
    emailRequired: "El campo email es obligatorio",
    emailInvalid: "Introduce una dirección de email válida",
    passwordRequired: "El campo contraseña es obligatorio",
    networkError: "No se pudo conectar con el servidor. Verifica tu conexión.",
  },
} as const;

// Regex para validación básica de email
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();

    // Validación básica
    if (!trimmedEmail) {
      setError(COPY.errors.emailRequired);
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError(COPY.errors.emailInvalid);
      return;
    }
    if (!password) {
      setError(COPY.errors.passwordRequired);
      return;
    }

    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email: trimmedEmail,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(COPY.errors.invalidCredentials);
      } else if (result?.ok) {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError(COPY.errors.networkError);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="animate-fade-in-up mb-10 text-center">
          <Image
            src="/LOGO-OLMODESIGN.png"
            alt="OlmoDesign"
            width={160}
            height={40}
            priority
            className="mx-auto"
          />
        </div>

        {/* Formulario */}
        <div className="animate-fade-in-up-delay-1">
          <h1 className="text-2xl font-semibold text-[var(--foreground)] mb-8 text-center">
            {COPY.title}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Campo Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[var(--foreground-muted)] mb-2"
              >
                {COPY.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={COPY.emailPlaceholder}
                autoComplete="email"
                disabled={isLoading}
                required
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? "login-error" : undefined}
                className="input-field"
              />
            </div>

            {/* Campo Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[var(--foreground-muted)] mb-2"
              >
                {COPY.passwordLabel}
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={COPY.passwordPlaceholder}
                autoComplete="current-password"
                disabled={isLoading}
                required
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? "login-error" : undefined}
                className="input-field"
              />
            </div>

            {/* Mensaje de error */}
            {error && (
              <div
                id="login-error"
                role="alert"
                className="text-sm text-[var(--color-error)] bg-[var(--color-error)]/10 px-4 py-3 rounded-[var(--radius-md)]"
              >
                {error}
              </div>
            )}

            {/* Botón Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full"
            >
              {isLoading ? COPY.submitting : COPY.submitButton}
            </button>
          </form>

          {/* Enlace volver */}
          <div className="mt-8 text-center">
            <Link
              href="/"
              className="text-sm text-[var(--foreground-muted)] hover:text-[var(--foreground)] transition-colors duration-200"
            >
              {COPY.backToHome}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
