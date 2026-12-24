import Anthropic from "@anthropic-ai/sdk";
import oracle from "@/content/site-oracle.json";

// The Oracle on the public website. Anyone can call it, so each message, answer and visitor is capped.
const PER_HOUR = 30;
const seen = new Map<string, { n: number; until: number }>();
function tooMany(ip: string) {
  const now = Date.now();
  if (seen.size > 5000) seen.clear();
  const s = seen.get(ip);
  if (!s || s.until < now) { seen.set(ip, { n: 1, until: now + 36e5 }); return false; }
  return ++s.n > PER_HOUR;
}

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ live: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return new Response(null, { status: 503 });
  if (tooMany(req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown")) return new Response(null, { status: 429 });
  const body = await req.json().catch(() => null);
  const messages: Anthropic.Beta.BetaMessageParam[] = (Array.isArray(body?.messages) ? body.messages : []).slice(-8)
    .map((m: { role?: string; content?: unknown }) => ({ role: m?.role === "assistant" ? "assistant" : "user", content: String(m?.content ?? "").slice(0, 1200) }));
  while (messages[0]?.role === "assistant") messages.shift();
  if (messages.at(-1)?.role !== "user" || messages.some((m) => !m.content)) return new Response(null, { status: 400 });

  const stream = new Anthropic().beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 1500,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: oracle.system,
    messages,
  });
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    async start(controller) {
      try {
        for await (const e of stream) {
          if (e.type === "content_block_delta" && e.delta.type === "text_delta") controller.enqueue(encoder.encode(e.delta.text));
        }
      } catch (e) {
        console.error(e);
      }
      controller.close();
    },
  }), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
