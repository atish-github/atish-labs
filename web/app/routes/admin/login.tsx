import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { Navigate } from "react-router";
import { z } from "zod";
import { useLoginMutation, type Credentials } from "../../features/auth/authApi";
import { problemOf } from "../../shared/api/errors";
import { Button } from "../../shared/ui/Button";
import { TextField } from "../../shared/ui/Field";
import type { RootState } from "../../store";
import type { Route } from "./+types/login";
import form from "../../styles/form.module.css";
import page from "../../styles/page.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Log in | Atish Labs" },
  { name: "robots", content: "noindex" },
];

const schema = z.object({
  username: z.string().min(1, "Enter your user name"),
  password: z.string().min(1, "Enter your password"),
});

export default function Login() {
  const signedIn = useSelector((s: RootState) => s.auth.status === "signedIn");
  const [login, { isLoading, error }] = useLoginMutation();
  const { register, handleSubmit, formState } = useForm<Credentials>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  if (signedIn) return <Navigate to="/admin" replace />;

  const wrong = error && "status" in error && error.status === 401;
  return (
    <>
      <h1 className={page.title}>Log in</h1>
      <form className={form.form} onSubmit={handleSubmit((v) => login(v))} noValidate>
        <TextField
          label="User name"
          autoComplete="username"
          autoCapitalize="none"
          error={formState.errors.username?.message}
          {...register("username")}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={formState.errors.password?.message}
          {...register("password")}
        />
        {error && (
          <p role="alert" className={form.error}>
            {wrong ? "User name or password is wrong." : problemOf(error).message}
          </p>
        )}
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </>
  );
}
