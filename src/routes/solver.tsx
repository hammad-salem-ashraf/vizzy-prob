import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Loader2, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { Slider } from "@/components/ui/slider";

import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import "katex/dist/katex.min.css";

export const Route = createFileRoute("/solver")({
  head: () => ({ meta: [{ title: "AI Problem Solver — Probabilis" }] }),
  component: SolverPage,
});

function SolverPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/solve",
        prepareSendMessagesRequest: async ({ messages }) => {
          const { data } = await supabase.auth.getSession();
          return {
            body: { messages },
            headers: { Authorization: `Bearer ${data.session?.access_token ?? ""}` },
          };
        },
      }),
    []
  );

  const { messages, setMessages, append, status } = useChat({ id: "solver", transport });
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Custom Simulator state
  const [customCode, setCustomCode] = useState("return Math.random() < 0.5; // Example: Flip a coin, return true for Heads");
  const [trials, setTrials] = useState(1000);
  const [simRunning, setSimRunning] = useState(false);
  const [simResult, setSimResult] = useState<{ successes: number; experimental: number } | null>(null);
  const [simError, setSimError] = useState("");

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, status]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === "submitted" || status === "streaming") return;
    const text = input;
    setInput("");
    
    // Clear previous simulation results
    setSimResult(null);
    setSimError("");
    setMessages([]); // Reset messages to act like a single-shot solver
    
    await append({ role: "user", content: text });
  };

  const runSimulation = () => {
    setSimRunning(true);
    setSimError("");
    setSimResult(null);
    try {
      // Safely evaluate the user's custom condition function
      // It should return a boolean (true if the trial was a success)
      const userFunc = new Function("trialIndex", customCode);
      
      let successes = 0;
      for (let i = 0; i < trials; i++) {
        if (userFunc(i)) {
          successes++;
        }
      }
      setSimResult({ successes, experimental: successes / trials });
    } catch (err) {
      setSimError(err instanceof Error ? err.message : "Error running simulation code.");
    }
    setSimRunning(false);
  };

  if (loading || !user) return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-8">
        <span className="text-xs uppercase tracking-wider text-accent">Problem Solver</span>
        <h1 className="mt-2 font-display text-4xl">AI Problem Solver</h1>
        <p className="mt-2 text-muted-foreground">
          Type any probability problem. The AI will derive the theoretical answer, and you can test it with the custom simulator below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col border p-6 shadow-sm">
            <form onSubmit={submit} className="flex flex-col gap-4">
              <label className="font-semibold text-foreground">What problem are you trying to solve?</label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g., What is the probability of getting exactly 2 heads in 5 coin tosses?"
                rows={3}
                className="w-full resize-none rounded-md border bg-background p-3 text-sm focus:border-ring focus:outline-none"
              />
              <Button type="submit" disabled={status === "submitted" || status === "streaming" || !input.trim()} className="self-end">
                {status === "submitted" || status === "streaming" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Solve
              </Button>
            </form>
          </Card>

          {messages.length > 0 && (
            <Card className="flex-1 overflow-hidden border p-6 shadow-sm">
              <h3 className="font-display text-xl mb-4">Theoretical Solution</h3>
              <div ref={scrollRef} className="max-h-[500px] overflow-y-auto pr-2">
                {messages.map((m) => {
                  if (m.role === "user") return null; // We already show what the user typed in the input
                  const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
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
              </div>
            </Card>
          )}
        </div>

        <div>
          <Card className="sticky top-24 p-6 shadow-sm">
            <h3 className="font-display text-xl">Custom Simulator</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Write a JavaScript function that represents a single trial. Return <code>true</code> if the condition is met.
            </p>
            
            <div className="mt-4">
              <label className="text-xs font-semibold text-foreground">Trial Logic (JavaScript):</label>
              <textarea
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                className="mt-1 w-full rounded-md border bg-secondary/30 p-3 font-mono text-xs focus:border-ring focus:outline-none"
                rows={6}
              />
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium">Trials: <span className="font-mono">{trials}</span></label>
              <Slider 
                min={100} max={100000} step={100} 
                value={[trials]} 
                onValueChange={(v) => setTrials(v[0])} 
                disabled={simRunning}
                className="mt-3" 
              />
            </div>

            <Button onClick={runSimulation} className="mt-6 w-full" disabled={simRunning}>
              {simRunning ? "Running..." : <><Play className="mr-2 h-4 w-4" /> Run Simulation</>}
            </Button>

            {simError && (
              <div className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {simError}
              </div>
            )}

            {simResult && (
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Stat label="Trials" value={trials} />
                <Stat label="Successes" value={simResult.successes} />
                <div className="col-span-2">
                  <Stat label="Experimental Probability" value={simResult.experimental.toFixed(4)} />
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-secondary/40 p-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl">{value}</div>
    </div>
  );
}
