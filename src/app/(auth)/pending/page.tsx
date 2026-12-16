import { requireProfile } from "@/features/auth/server";
import { Notice } from "@/features/auth/screens";
export default async function Page() {
  const profile = await requireProfile("pending");
  return (
    <Notice
      message={
        profile.status === "pending_guardian"
          ? "pending_guardian"
          : "pending_coach"
      }
    />
  );
}
