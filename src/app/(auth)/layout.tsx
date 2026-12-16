import type { Metadata } from "next";
import type { ReactNode } from "react";
import AuthContainer from "@/components/auth/components/AuthContainer";
import { en } from "@/i18n/en";

export const metadata: Metadata = {
  title: `${en.signInOrRegister} | LoadLens`,
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthContainer>{children}</AuthContainer>;
}
