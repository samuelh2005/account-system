import { forwardAccountApi } from "@/lib/account-api";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params;
  return forwardAccountApi(request, `/api/admin/users/${encodeURIComponent(userId)}/membership`);
}
