"use client";

import { Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Preferences, RoleField } from "@/features/auth/fields";
import { AuthForm } from "@/features/auth/auth-form";
import { useLocale } from "@/i18n/locale";
import { FormField, PasswordField } from "./form-fields";

export default function Register({ loginHref }: { loginHref: string }) {
  const { copy } = useLocale();
  return (
    <AuthForm
      mode="register"
      title={copy.create}
      description={copy.createDescription}
      submitLabel={copy.register}
      footer={
        <Link className={buttonVariants({ variant: "ghost" })} href={loginHref}>
          {copy.existingUser}
        </Link>
      }
    >
      <div className="form-grid">
        <FormField
          name="firstName"
          id="register-firstName"
          label={copy.firstName}
          autoComplete="given-name"
          icon={UserRound}
        />
        <FormField
          name="lastName"
          id="register-lastName"
          label={copy.lastName}
          autoComplete="family-name"
          icon={UserRound}
        />
      </div>
      <FormField
        name="email"
        id="register-email"
        label={copy.email}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        icon={Mail}
      />
      <PasswordField mode="register" />
      <RoleField />
      <Preferences />
    </AuthForm>
  );
}
