import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in — Titiksha",
  description: "Welcome back to your quiet corner of Titiksha.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
