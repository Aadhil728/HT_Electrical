import { getProducts } from "@/lib/db";
import { json } from "@/lib/api";

export async function GET() {
  return json(await getProducts());
}
