import { onboardingDefaults } from "@/features/auth/server";
import { AccountForm } from "@/features/auth/screens";
export default async function Page() {
  return (
    <AccountForm mode="onboarding" defaults={await onboardingDefaults()} />
  );
}
