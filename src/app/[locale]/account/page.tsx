import type { Metadata } from "next";
import { Account, type AccountTab } from "@/components/account/Account";

export const metadata: Metadata = {
  title: "Account — Titiksha",
  description:
    "Your profile, membership, payments, and a quiet way to send the makers a note.",
};

const TABS: AccountTab[] = ["profile", "membership", "payments", "feedback"];

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = TABS.includes(tab as AccountTab)
    ? (tab as AccountTab)
    : "profile";
  return <Account initialTab={initialTab} />;
}
