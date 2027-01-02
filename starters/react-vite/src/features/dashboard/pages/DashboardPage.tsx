import type { User } from "@/types/user.types";

export function DashboardPage({ user }: { user: User | null }) {
  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">
        Dashboard
      </p>
      <h1 className="mt-2 text-3xl font-bold text-slate-950">
        Welcome{user?.name ? `, ${user.name}` : ""}
      </h1>
      <p className="mt-3 max-w-2xl text-slate-600">
        This protected route demonstrates TanStack Router composition and TanStack
        Query-owned server session state.
      </p>
      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-500">Signed-in account</p>
        <p className="mt-1 font-medium text-slate-900">
          {user?.email ?? "Session loaded"}
        </p>
      </div>
    </section>
  );
}
