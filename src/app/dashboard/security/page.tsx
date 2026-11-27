import Link from "next/link";
import { requireSession } from "@/lib/session";
import { SecurityPanel } from "@/components/security-panel";

export default async function SecurityPage() {
  await requireSession();
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-6">
      <Link href="/dashboard" className="text-sm text-muted-foreground underline">Back</Link>
      <SecurityPanel />
    </main>
  );
}
