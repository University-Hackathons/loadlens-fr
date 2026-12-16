"use client";

import { Mail, Phone, UserRound } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuthForm } from "@/features/auth/auth-form";
import { languages, useLocale } from "@/i18n/locale";
import { FormField, PasswordField } from "./form-fields";

export default function Register({ loginHref }: { loginHref: string }) {
  const { copy, locale } = useLocale();
  return (
    <AuthForm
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
          id="register-firstName"
          label={copy.firstName}
          autoComplete="given-name"
          icon={UserRound}
        />
        <FormField
          id="register-lastName"
          label={copy.lastName}
          autoComplete="family-name"
          icon={UserRound}
        />
      </div>
      <FormField
        id="register-phone"
        label={copy.phone}
        type="tel"
        autoComplete="tel"
        placeholder="0771234567"
        icon={Phone}
      />
      <FormField
        id="register-email"
        label={copy.email}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        icon={Mail}
      />
      <PasswordField mode="register" />
      <div>
        <Label
          htmlFor="register-language"
          className="mb-1.5 block text-sm font-medium"
        >
          {copy.preferred}
        </Label>
        <Select defaultValue={locale} items={languages}>
          <SelectTrigger id="register-language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="min-w-0">
            {languages.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </AuthForm>
  );
}
