import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { useLogout } from "@/features/auth/hooks/useLogin";

const workspaceName = "Codexveer workspace";

export function AppShell({ children }: { children: ReactNode }) {
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
        <span className="font-bold text-slate-900">{workspaceName}</span>
        <Button
          variant="outline"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          Sign out
        </Button>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
