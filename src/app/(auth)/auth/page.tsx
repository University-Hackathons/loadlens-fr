import { resumeSession } from "@/features/auth/server";
import Login from "@/components/auth/components/Login";
import Register from "@/components/auth/components/Register";
import { authSwitchHref } from "@/components/auth/return-to";

export default async function AuthPage({ searchParams }: PageProps<"/auth">) {
  await resumeSession();
  const { mode, returnTo } = await searchParams;
  return mode === "register" ? (
    <Register loginHref={authSwitchHref("/login", returnTo)} />
  ) : (
    <Login registerHref={authSwitchHref("/register", returnTo)} />
  );
}
