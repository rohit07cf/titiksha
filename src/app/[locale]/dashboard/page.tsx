import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = {
  title: "Your nook — Titiksha",
  description:
    "Your quiet reading trail: blogs read, saved pieces, your recovery path, and a gentle suggestion for what's next.",
};

export default function DashboardPage() {
  return <Dashboard />;
}
