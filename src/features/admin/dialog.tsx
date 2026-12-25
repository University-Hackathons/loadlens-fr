"use client";

import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useLocale } from "@/i18n/locale";
import { adminCopy } from "./copy";
import { runCommand } from "./actions";
import { command, type Command } from "./model";

export function CommandDialog({
  accountId,
  title,
  subject,
  help,
  onClose,
  onSaved,
  build,
  children,
}: {
  accountId: string;
  title: string;
  subject?: string;
  help?: string;
  onClose: () => void;
  onSaved?: () => void;
  build: () => Command;
  children?: ReactNode;
}) {
  const { copy, locale } = useLocale();
  const t = adminCopy(locale);
  const cache = useQueryClient();
  const [invalid, setInvalid] = useState(false);
  const mutation = useMutation({
    mutationFn: runCommand,
    onSuccess: async (result) => {
      if (result !== "ok") return;
      await cache.invalidateQueries({ queryKey: ["admin", accountId] });
      onSaved?.();
      onClose();
    },
  });
  return (
    <Dialog title={title} busy={mutation.isPending} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const parsed = command.safeParse(build());
          setInvalid(!parsed.success);
          if (parsed.success) mutation.mutate(parsed.data);
        }}
      >
        {subject && <p className="font-semibold wrap-anywhere">{subject}</p>}
        {help && <p>{help}</p>}
        <p className="text-muted-foreground">{t("confirmHelp")}</p>
        <fieldset className="space-y-3" disabled={mutation.isPending}>
          {children}
        </fieldset>
        {(invalid || mutation.isError || mutation.data === "error") && (
          <p role="alert">{t("saveError")}</p>
        )}
        {mutation.data === "conflict" && <p role="alert">{t("conflict")}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            {copy.cancelTeam}
          </Button>
          <Button disabled={mutation.isPending} type="submit">
            {mutation.isPending ? copy.loading : t("confirm")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
