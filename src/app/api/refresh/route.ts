import { refreshCacheTag } from "@/features/fpl/api/client";

export async function GET() {
  await refreshCacheTag();

  return Response.json(true);
}
