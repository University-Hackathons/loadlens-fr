"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Link2, RefreshCw } from "lucide-react";
import { useLocale } from "@/i18n/locale";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Secret } from "./schema";
import { issueInvitation } from "./actions";

export function Invite({
  id,
  active,
  secret,
  save,
  close,
}: {
  id: string;
  active: boolean;
  secret?: Secret;
  save: (s: Secret) => void;
  close: () => void;
}) {
  const { copy, locale } = useLocale();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function issue() {
    setBusy(true);
    setMessage("");
    try {
      save(await issueInvitation(id, true));
      setConfirm(false);
    } catch {
      setMessage(copy.teamError);
    } finally {
      setBusy(false);
    }
  }
  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(copy.copied);
    } catch {
      setMessage(copy.copyFailed);
    }
  }
  return (
    <Dialog title={copy.invite} busy={busy} onClose={close}>
      {confirm ? (
        <>
          <p>{copy.rotatePrompt}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setConfirm(false)}
            >
              {copy.cancelTeam}
            </Button>
            <Button disabled={busy} variant="destructive" onClick={issue}>
              {busy ? copy.loading : copy.regenerate}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-muted-foreground">{copy.inviteHelp}</p>
          {secret ? (
            <div className="space-y-3">
              <QRCodeSVG
                value={secret.link}
                size={192}
                marginSize={4}
                title={copy.invite}
                className="mx-auto rounded-lg"
              />
              <p className="text-center text-xs text-muted-foreground">
                {copy.expires} ·{" "}
                {new Intl.DateTimeFormat(locale + "-LK", {
                  timeZone: "Asia/Colombo",
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(secret.expires_at))}
              </p>
              <Input
                aria-label={copy.joinCode}
                readOnly
                value={secret.code}
                onFocus={(e) => e.target.select()}
                className="font-mono text-sm"
              />
              <Input
                aria-label={copy.copyLink}
                readOnly
                value={secret.link}
                onFocus={(e) => e.target.select()}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  className="flex-1"
                  onClick={() => copyText(secret.code)}
                >
                  <Copy />
                  {copy.copyCode}
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  onClick={() => copyText(secret.link)}
                >
                  <Link2 />
                  {copy.copyLink}
                </Button>
              </div>
            </div>
          ) : active ? (
            <p>{copy.existingInvite}</p>
          ) : null}
          {secret || active ? (
            <Button
              className="w-full"
              variant="outline"
              onClick={() => {
                setMessage("");
                setConfirm(true);
              }}
            >
              <RefreshCw />
              {copy.regenerate}
            </Button>
          ) : (
            <Button className="w-full" disabled={busy} onClick={issue}>
              {busy ? copy.loading : copy.generate}
            </Button>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </Dialog>
  );
}
