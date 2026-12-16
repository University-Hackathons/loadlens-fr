import Register from "@/components/auth/components/Register";
import { authSwitchHref } from "@/components/auth/return-to";

export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const { returnTo } = await searchParams;
  return <Register loginHref={authSwitchHref("/login", returnTo)} />;
}
