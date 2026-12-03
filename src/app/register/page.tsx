import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Register a new account.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      description="Enter your details below to get started."
      footerPrompt="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthShell>
  );
}
