import { updateOrderStatus } from "@/lib/db";
import { fail, json, requireAdmin } from "@/lib/api";
import type { Order } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { id } = await params;
    const { status, reason } = (await req.json()) as { status: Order["status"]; reason?: string };
    return json({ order: await updateOrderStatus(id, status, reason) });
  } catch (e) {
    return fail(e);
  }
}
