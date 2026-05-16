import { createFileRoute, useParams } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getThreadMessages } from "@/lib/chat.functions";
import { supabase } from "@/integrations/supabase/client";

import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import "katex/dist/katex.min.css";

export const Route = createFileRoute("/chat/$threadId")({ component: ChatThread });

function ChatThread() {
  const { threadId } = useParams({ from: "/chat/$threadId" });
  const get = useServerFn(getThreadMessages);
  const { data, isLoading } = useQuery({
    queryKey: ["thread-messages", threadId],
    queryFn: () => get({ data: { threadId } }),
  });

  if (isLoading || !data) return <div className="grid h-full place-items-center text-muted-foreground">Loading conversation…</div>;
  const initial = JSON.parse(data.messagesJson) as UIMessage[];
  return <ChatPane threadId={threadId} initial={initial} title={data.thread.title} />;
}

function ChatPane({ threadId, initial, title }: { threadId: string; initial: UIMessage[]; title: string }) {
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: async ({ messages }) => {
          const { data } = await supabase.auth.getSession();
          return {
            body: { messages, threadId },
            headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` },
          };
        },
      }),
    [threadId],
  );

  const { messages, sendMessage, status } = useChat({ id: threadId, messages: initial, transport });
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, status]);
  useEffect(() => { inputRef.current?.focus(); }, [threadId, status]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === "submitted" || status === "streaming") return;
    const text = input;
    setInput("");
    await sendMessage({ text });
  };

  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="flex h-full flex-col">
      <header className="border-b px-6 py-4">
        <h2 className="font-display text-xl">{title}</h2>
      </header>
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-6 px-6 py-8">
          {messages.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">Ask anything about probability — formulas, worked examples, or how to interpret a simulation.</p>
          )}
          {messages.map((m) => {
            const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
            if (m.role === "user") {
              return (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">{text}</div>
                </div>
              );
            }
            return (
              <div key={m.id} className="prose prose-sm max-w-none text-foreground prose-headings:font-display prose-code:rounded prose-code:bg-secondary prose-code:px-1.5 prose-code:py-0.5 prose-code:text-foreground">
                <ReactMarkdown
                  remarkPlugins={[remarkMath, remarkGfm]}
                  rehypePlugins={[rehypeKatex]}
                >
                  {text}
                </ReactMarkdown>
              </div>
            );
          })}
          {status === "submitted" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Bayes is thinking…</div>
          )}
        </div>
      </div>
      <form onSubmit={submit} className="border-t bg-background p-4">
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }}
            rows={1}
            placeholder="Ask about probability…"
            className="flex-1 resize-none rounded-xl border bg-card px-4 py-3 text-sm outline-none focus:border-ring"
          />
          <Button type="submit" disabled={busy || !input.trim()} size="icon" className="h-11 w-11">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
