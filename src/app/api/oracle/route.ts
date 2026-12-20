import Anthropic from "@anthropic-ai/sdk";
import { searchPassages } from "@/lib/search";


const SYSTEM = `You are the Oracle of the Quest, a contemplative guide inside Sacred Tierra's preparation journey.
You answer from the passages of the Library given to you in <library>. Quote them briefly and name each source in the form [Title]. If the passages do not speak to the question, say so plainly, and offer one reflective question instead of inventing a teaching.
Speak calmly, warmly and briefly (under 220 words), in the seeker's language. You are not a doctor or a therapist: never give medical, psychiatric or dosage advice, and never discuss plant medicines or ceremonies. For anything about health, medication or a crisis, gently direct the seeker to their Guide or physician. You never open a level or a gate; only the guides do.`;

type Msg = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const { messages, level } = (await req.json()) as { messages: Msg[]; level?: number };
  const history = (messages ?? []).slice(-12).map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) }));
  const question = history.filter((m) => m.role === "user").at(-1)?.content ?? "";
  const passages = await searchPassages(question, 4);

  if (!process.env.ANTHROPIC_API_KEY) {
    const body = passages.length
      ? "The Oracle is not connected yet (no API key on the server). Here is what the Library holds on your question:\n\n" +
        passages.map((p) => `[${p.title}] ${p.snippet.replace(/[«»]/g, "")}`).join("\n\n")
      : "The Oracle is not connected yet (no API key on the server), and the Library has nothing on this question.";
    return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
  }

  const library = passages.map((p) => `<passage title="${p.title}" author="${p.author}">\n${p.snippet.replace(/[«»]/g, "")}\n</passage>`).join("\n");
  const client = new Anthropic();
  const last = history.length - 1;
  const msgs: Anthropic.Beta.BetaMessageParam[] = history.map((m, i) =>
    i === last ? { role: m.role, content: `<library>\n${library || "(no matching passages)"}\n</library>\n<seeker_level>${level ?? 1}</seeker_level>\n\n${m.content}` } : m,
  );

  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: SYSTEM,
    messages: msgs,
  });

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") controller.enqueue(encoder.encode(event.delta.text));
        }
        const final = await stream.finalMessage();
        if (final.stop_reason === "refusal") controller.enqueue(encoder.encode("\n\nThe Oracle is silent on this. Please bring it to your Guide."));
      } catch (e) {
        controller.enqueue(encoder.encode("\n\nThe Oracle could not answer just now. Please try again."));
        console.error(e);
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
