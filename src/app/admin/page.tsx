import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { AdminUsers } from "@/components/admin-users";

export default async function AdminPage() {
  const { user } = await requireSession();
  if (user.role !== "admin") redirect("/dashboard");
  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1 className="text-xl font-semibold">Users</h1>
      <AdminUsers currentUserId={user.id} />
    </main>
  );
}
