import { notFound } from "next/navigation";
import { requireProfile } from "@/features/auth/server";

export default async function UnknownSection() {
  await requireProfile("athlete");
  notFound();
}
