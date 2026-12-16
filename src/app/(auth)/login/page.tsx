import Login from "@/components/auth/components/Login";
import { authSwitchHref } from "@/components/auth/return-to";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { returnTo } = await searchParams;
  return <Login registerHref={authSwitchHref("/register", returnTo)} />;
}
