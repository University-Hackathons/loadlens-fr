"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { lockAccount } from "./db";

export function LockOnAuthPage() {
  const path = usePathname();
  useEffect(() => {
    // Settings is still an authenticated workspace; entry and recovery routes
    // must hide the previous account's local records.
    if (path !== "/settings" && path !== "/dashboard")
      void lockAccount().catch(() => undefined);
  }, [path]);
  return null;
}
