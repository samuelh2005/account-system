import { forwardAccountApi } from "@/lib/account-api";

export async function GET(request: Request) {
  return forwardAccountApi(request, "/api/admin/overview");
}
