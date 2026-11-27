import { AuthForm } from "@/components/auth-form";
import { safeCallback } from "@/lib/safe-redirect";

export default async function Page({ searchParams }: { searchParams: Promise<{ callbackURL?: string }> }) {
  const { callbackURL } = await searchParams;
  return <AuthForm mode="register" callbackURL={safeCallback(callbackURL)} />;
}
