import { requireProfile } from "@/features/auth/server";
export default async function Page() {
  await requireProfile();
  return null;
}
