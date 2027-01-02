import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { loginSchema, type LoginFormValues } from "@/features/auth/model/loginSchema";
import { useLogin } from "@/features/auth/hooks/useLogin";

export function LoginForm() {
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const submit = handleSubmit((values) => login.mutate(values));

  return (
    <form className="space-y-5" onSubmit={submit}>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          {...register("email")}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-700">{errors.email.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          className="w-full rounded-md border border-slate-300 px-3 py-2"
          {...register("password")}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-700">{errors.password.message}</p>
        )}
      </div>
      {login.isError && (
        <p className="text-sm text-red-700" role="alert">
          {login.error instanceof Error ? login.error.message : "Unable to sign in."}
        </p>
      )}
      <Button className="w-full" type="submit" disabled={login.isPending}>
        {login.isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
