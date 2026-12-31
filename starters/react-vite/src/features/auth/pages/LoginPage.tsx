import { LoginForm } from "@/features/auth/components/LoginForm";

export function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6 py-12">
      <section className="w-full rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
          Codexveer starter
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-950">Sign in</h1>
        <p className="mt-2 mb-7 text-sm text-slate-600">
          Use the authentication service configured for this project.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
