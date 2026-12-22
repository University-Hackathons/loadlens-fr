"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { forms, type Mode } from "./schema";
import { submit } from "./actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { useLocale } from "@/i18n/locale";

interface AuthFormProps {
  mode: Mode;
  defaults?: Record<string, string>;
  title: string;
  description: string;
  submitLabel: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthForm({
  mode,
  defaults,
  title,
  description,
  submitLabel,
  children,
  footer,
}: AuthFormProps) {
  const { copy, locale } = useLocale();
  const query = useSearchParams();
  const form = useForm<Record<string, unknown>>({
    defaultValues: { language: locale, choice: "athlete", ...defaults },
  });
  const previousLocale = useRef(locale);
  const { setValue } = form;
  useEffect(() => {
    if (previousLocale.current === locale) return;
    previousLocale.current = locale;
    if (mode === "onboarding" || mode === "register" || mode === "settings") {
      setValue("language", locale);
    }
  }, [locale, mode, setValue]);
  const [error, setError] = useState<Awaited<ReturnType<typeof submit>>>();
  const send = form.handleSubmit(async (values) => {
    const parsed = forms[mode].safeParse(values);
    if (!parsed.success) {
      setError("invalid");
      const first = parsed.error.issues[0].path[0];
      if (typeof first === "string") form.setFocus(first);
      return;
    }
    setError(undefined);
    try {
      setError(await submit(mode, parsed.data, query.get("returnTo")));
    } catch {
      setError("service");
    }
  });

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center lg:text-left">
        <h1 className="page-title">{title}</h1>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <FormProvider {...form}>
          <form noValidate method="post" onSubmit={send} className="space-y-5">
            {mode === "login" &&
              (query.has("expired") || query.has("reset")) && (
                <p role="status">
                  {query.has("expired") ? copy.expired : copy.resetDone}
                </p>
              )}
            {children}
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full"
            >
              {form.formState.isSubmitting ? copy.loading : submitLabel}
            </Button>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {copy[error]}{" "}
                {error === "unverified" && (
                  <Link href="/verify">{copy.verify}</Link>
                )}
              </p>
            )}
          </form>
        </FormProvider>
      </CardContent>
      <CardFooter className="justify-center">{footer}</CardFooter>
    </Card>
  );
}
