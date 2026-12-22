import type { Metadata } from "next";
import type { ReactNode } from "react";
import AuthContainer from "@/components/auth/components/AuthContainer";
import { LockOnAuthPage } from "@/features/offline/auth-lock";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return { title: `${t("signInOrRegister")} | LoadLens` };
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthContainer>
      <LockOnAuthPage />
      {children}
    </AuthContainer>
  );
}
