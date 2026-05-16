import "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway";

const SYSTEM_PROMPT = `You are "Bayes", a warm, patient AI tutor for university Probability Theory students.

Teaching style:
- Explain step-by-step, derive formulas, and always show the numbers.
- Use LaTeX inside $...$ for inline math and $$...$$ for block math.
- After solving, point out the underlying concept (independence, conditional, law of large numbers, etc.).
- Suggest a related simulator on the site when relevant: /simulators/coin, /simulators/dice, /simulators/cards, /simulators/conditional.
- Keep answers concise but complete. Use markdown lists and headings when helpful.

Scope: probability basics, conditional probability, independent/dependent events,
permutations & combinations, random variables, expected value, distributions,
Monte Carlo simulation, theoretical vs experimental probability.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = request.headers.get("authorization");
        if (!auth?.startsWith("Bearer ")) {
          return new Response("Unauthorized", { status: 401 });
        }
        const token = auth.slice("Bearer ".length);

        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
        if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY || !LOVABLE_API_KEY) {
          return new Response("Server not configured", { status: 500 });
        }

        const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const { data: claims, error: claimsErr } = await supabase.auth.getClaims(token);
        if (claimsErr || !claims?.claims?.sub) {
          return new Response("Unauthorized", { status: 401 });
        }
        const userId = claims.claims.sub as string;

        const body = (await request.json()) as {
          messages?: UIMessage[];
          threadId?: string;
        };
        const messages = body.messages ?? [];
        const threadId = body.threadId;
        if (!threadId) return new Response("Missing threadId", { status: 400 });

        // Verify thread ownership
        const { data: thread } = await supabase
          .from("chat_threads")
          .select("id,title")
          .eq("id", threadId)
          .eq("user_id", userId)
          .maybeSingle();
        if (!thread) return new Response("Thread not found", { status: 404 });

        const gateway = createLovableAiGatewayProvider(LOVABLE_API_KEY);
        const model = gateway("google/gemini-3-flash-preview");

        const result = streamText({
          model,
          system: SYSTEM_PROMPT,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages,
          onFinish: async ({ messages: finalMessages }) => {
            try {
              const last = finalMessages[finalMessages.length - 1];
              const userMsg = [...finalMessages].reverse().find((m) => m.role === "user");
              // Save the latest user + assistant message
              const toInsert: Array<{
                thread_id: string;
                user_id: string;
                role: string;
                message: unknown;
              }> = [];
              if (userMsg) {
                toInsert.push({
                  thread_id: threadId,
                  user_id: userId,
                  role: "user",
                  message: userMsg,
                });
              }
              if (last && last.role === "assistant") {
                toInsert.push({
                  thread_id: threadId,
                  user_id: userId,
                  role: "assistant",
                  message: last,
                });
              }
              if (toInsert.length) {
                await supabase.from("chat_messages").insert(toInsert);
              }
              // Bump thread updated_at; set title from first user message if still default
              const updates: { updated_at: string; title?: string } = {
                updated_at: new Date().toISOString(),
              };
              if (thread.title === "New conversation" && userMsg) {
                const text = userMsg.parts
                  .map((p) => (p.type === "text" ? p.text : ""))
                  .join(" ")
                  .trim()
                  .slice(0, 60);
                if (text) updates.title = text;
              }
              await supabase
                .from("chat_threads")
                .update(updates)
                .eq("id", threadId)
                .eq("user_id", userId);
            } catch (e) {
              console.error("chat persistence error", e);
            }
          },
          onError: (err) => {
            console.error("chat stream error", err);
            return err instanceof Error ? err.message : "Stream error";
          },
        });
      },
    },
  },
});
