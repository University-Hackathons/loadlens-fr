"use client";
import { useFormContext, useWatch } from "react-hook-form";
import { Mail, Hash, UserRound } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  FormField,
  PasswordField,
} from "@/components/auth/components/form-fields";
import { useLocale } from "@/i18n/locale";
import { AuthForm } from "./auth-form";
import { Preferences, RoleField } from "./fields";
import { logout } from "./actions";
import { unsubscribeLocal } from "@/features/notifications/browser";

export function SignOut() {
  const { copy } = useLocale();
  return (
    <form
      action={async () => {
        await Promise.race([
          unsubscribeLocal().catch(() => undefined),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
        await logout();
      }}
    >
      <Button variant="ghost">{copy.logout}</Button>
    </form>
  );
}
export function Notice({
  message,
}: {
  message: "pending_guardian" | "pending_coach" | "unauthorized" | "service";
}) {
  const { copy } = useLocale();
  return (
    <Card>
      <CardContent className="space-y-4 text-center">
        <h1 className="page-title">{copy[message]}</h1>
        <Link href="/dashboard" prefetch={false} className="text-primary">
          {copy.dashboard}
        </Link>
        <SignOut />
      </CardContent>
    </Card>
  );
}

function Consent() {
  const { copy } = useLocale();
  const { register, setValue } = useFormContext();
  const resetConsent = () => setValue("consent", false);
  const [age, choice] = useWatch({ name: ["age_band", "choice"] });
  return (
    <>
      <RoleField />
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{copy.age}</legend>
        <div className="form-grid">
          <Label>
            <input
              type="radio"
              {...register("age_band", { onChange: resetConsent })}
              value="under_18"
            />
            {copy.minor}
          </Label>
          <Label>
            <input
              type="radio"
              {...register("age_band", { onChange: resetConsent })}
              value="18_plus"
            />
            {copy.adult}
          </Label>
        </div>
      </fieldset>
      {age === "under_18" && choice === "coach" ? (
        <p role="alert">{copy.coachAge}</p>
      ) : (
        age && (
          <Label className="items-start leading-5">
            <input
              key={age}
              type="checkbox"
              {...register("consent", { shouldUnregister: true })}
            />
            {age === "under_18" ? copy.consentMinor : copy.consentAdult}
          </Label>
        )
      )}
    </>
  );
}

export function AccountForm({
  mode,
  defaults,
}: {
  mode: "onboarding" | "settings";
  defaults: Record<string, string>;
}) {
  const { copy } = useLocale();
  return (
    <AuthForm
      mode={mode}
      defaults={defaults}
      title={copy[mode]}
      description="LoadLens"
      submitLabel={mode === "settings" ? copy.save : copy.continueLabel}
      footer={
        <>
          {mode === "settings" && (
            <Link href="/dashboard">{copy.dashboard}</Link>
          )}
          <SignOut />
        </>
      }
    >
      <FormField
        name="display_name"
        id="display-name"
        label={copy.displayName}
        icon={UserRound}
        autoComplete="name"
      />
      <Preferences />
      {mode === "onboarding" && <Consent />}
    </AuthForm>
  );
}
export function EmailForm({
  mode,
}: {
  mode: "verify" | "forgot" | "reset" | "resend";
}) {
  const { copy } = useLocale();
  return (
    <AuthForm
      mode={mode}
      title={copy[mode]}
      submitLabel={mode === "forgot" ? copy.send : copy[mode]}
      description={
        mode === "resend"
          ? copy.email
          : mode === "forgot"
            ? copy.send
            : mode === "reset"
              ? copy.recoveryInstructions
              : copy.checkMail
      }
      footer={
        <div className="flex gap-4">
          <Link href="/login">{copy.login}</Link>
          {mode === "verify" && <Link href="/resend">{copy.resend}</Link>}
          {mode === "reset" && <Link href="/forgot-password">{copy.send}</Link>}
        </div>
      }
    >
      <FormField
        name="email"
        id="email"
        label={copy.email}
        type="email"
        autoComplete="email"
        icon={Mail}
      />
      {(mode === "reset" || mode === "verify") && (
        <FormField
          name="code"
          id="code"
          label={copy.code}
          inputMode="numeric"
          autoComplete="one-time-code"
          icon={Hash}
        />
      )}
      {mode === "reset" && <PasswordField mode="register" />}
    </AuthForm>
  );
}
