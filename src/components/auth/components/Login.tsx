"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AuthForm } from "@/features/auth/auth-form";
import { useLocale } from "@/i18n/locale";
import { FormField, PasswordField } from "./form-fields";

export default function Login({ registerHref }: { registerHref: string }) {
  const { copy } = useLocale();
  return (
    <AuthForm
      mode="login"
      title={copy.welcome}
      description={copy.loginDescription}
      submitLabel={copy.login}
      footer={
        <div className="text-center text-sm text-muted-foreground">
          {copy.newUser}{" "}
          <Link
            className={buttonVariants({ variant: "ghost" })}
            href={registerHref}
          >
            {copy.signUp}
          </Link>
        </div>
      }
    >
      <div className="space-y-4">
        <FormField
          id="login-identifier"
          type="email"
          name="email"
          autoComplete="username"
          icon={Mail}
          label={copy.email}
          placeholder="you@example.com"
        />
        <PasswordField mode="login" />
        <Link href="/forgot-password" className="text-sm text-primary">
          {copy.forgot}
        </Link>
      </div>
    </AuthForm>
  );
}
