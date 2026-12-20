import { searchPassages } from "@/lib/search";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.slice(0, 200) ?? "";
  if (!q.trim()) return Response.json([]);
  return Response.json(await searchPassages(q, 12));
}
