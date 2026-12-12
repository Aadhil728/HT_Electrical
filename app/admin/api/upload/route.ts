import { uploadImage } from "@/lib/db";
import { fail, json, requireAdmin } from "@/lib/api";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { dataUrl } = (await req.json()) as { dataUrl: string };
    return json({ url: await uploadImage(dataUrl) });
  } catch (e) {
    return fail(e);
  }
}
