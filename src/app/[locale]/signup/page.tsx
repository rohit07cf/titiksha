import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Join — Titiksha",
  description: "Make a small, warm corner of Titiksha your own.",
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
