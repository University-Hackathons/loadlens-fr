"use client";

import { useState, type ReactNode } from "react";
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
  title: string;
  description: string;
  submitLabel: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthForm({
  title,
  description,
  submitLabel,
  children,
  footer,
}: AuthFormProps) {
  const { copy } = useLocale();
  const [showNotice, setShowNotice] = useState(false);
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-2 text-center lg:text-left">
        <h1 className="page-title">{title}</h1>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Keep credentials local until a real authentication service is connected. */}
        <form
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            setShowNotice(true);
          }}
          className="space-y-5"
        >
          {children}
          <Button type="submit" className="w-full">
            {submitLabel}
          </Button>
          {showNotice && (
            <p role="status" className="text-sm text-muted-foreground">
              {copy.unavailable}
            </p>
          )}
        </form>
      </CardContent>
      <CardFooter className="justify-center">{footer}</CardFooter>
    </Card>
  );
}
