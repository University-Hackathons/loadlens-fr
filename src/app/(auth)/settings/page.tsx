import { requireProfile } from "@/features/auth/server";
import { AccountForm } from "@/features/auth/screens";
export default async function Page() {
  const { display_name, language } = await requireProfile("settings");
  return <AccountForm mode="settings" defaults={{ display_name, language }} />;
}
