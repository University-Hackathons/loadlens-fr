"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { code } from "./schema";
import { useLocale } from "@/i18n/locale";
import { Card, CardContent } from "@/components/ui/card";

const key = "loadlens-team-invite";
export function pendingCode() {
  try {
    const saved = sessionStorage.getItem(key);
    if (!saved) return;
    const [expires, value] = saved.split(":");
    if (Number(expires) > Date.now() && code.safeParse(value).success)
      return value;
  } catch {
    return;
  }
}
export function clearCode() {
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* Storage is optional. */
  }
}

export function IncomingInvite() {
  const { copy } = useLocale();
  const router = useRouter();
  const [message, setMessage] = useState("");
  useEffect(() => {
    const incoming = code.safeParse(
      new URLSearchParams(location.hash.slice(1)).get("invite"),
    );
    if (!incoming.success) {
      queueMicrotask(() => setMessage(copy.invalidCode));
      return;
    }
    try {
      sessionStorage.setItem(
        key,
        Date.now() + 30 * 60_000 + ":" + incoming.data,
      );
      router.replace("/athlete/teams");
    } catch {
      queueMicrotask(() => setMessage(incoming.data));
    }
  }, [router, copy]);
  return (
    <Card>
      <CardContent className="space-y-3 wrap-anywhere">
        <h1 className="page-title">{copy.joinTeam}</h1>
        <p role="status">{message || copy.loading}</p>
        <Link href="/athlete/teams" className="text-primary">
          {copy.myTeams}
        </Link>
      </CardContent>
    </Card>
  );
}

export function ResumeInvite() {
  const router = useRouter();
  useEffect(() => {
    if (pendingCode()) router.replace("/athlete/teams");
  }, [router]);
  return null;
}
