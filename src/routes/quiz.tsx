import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Probability Quiz & Leaderboard — Probabilis" },
      { name: "description", content: "Test your probability knowledge and climb the leaderboard." },
    ],
  }),
  component: Quiz,
});

const QUESTIONS = [
  { q: "Toss two coins. P(both heads)?", choices: ["1/2", "1/4", "1/3", "1/8"], answer: 1 },
  { q: "Roll a die. P(prime number)?", choices: ["1/6", "1/2", "1/3", "2/3"], answer: 1 },
  { q: "Draw a card. P(red OR face)?", choices: ["26/52", "32/52", "28/52", "20/52"], answer: 1 },
  { q: "Two dice. P(sum = 8)?", choices: ["5/36", "1/6", "1/8", "6/36"], answer: 0 },
  { q: "Given card is red, P(it is a heart)?", choices: ["1/4", "1/2", "13/52", "1/13"], answer: 1 },
];

function Quiz() {
  const { user } = useAuth();
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === QUESTIONS[i].answer) setScore((s) => s + 1);
    setTimeout(() => {
      if (i + 1 >= QUESTIONS.length) setDone(true);
      else { setI((x) => x + 1); setPicked(null); }
    }, 800);
  };

  useEffect(() => {
    if (done && user) {
      (async () => {
        const name = user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "Anonymous";
        const { error } = await supabase.from("quiz_scores").insert({
          user_id: user.id, display_name: name, score, total: QUESTIONS.length,
        });
        if (error) toast.error("Could not save score");
        else toast.success("Score saved to leaderboard!");
      })();
    }
  }, [done, user, score]);

  const { data: board } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_scores").select("display_name,score,total,created_at")
        .order("score", { ascending: false }).order("created_at", { ascending: false }).limit(10);
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 lg:grid-cols-[1.4fr_1fr]">
      <Card className="bg-card-gradient p-8">
        <span className="text-xs uppercase tracking-wider text-accent">Quiz</span>
        <h1 className="mt-2 font-display text-4xl">Probability check-up</h1>
        {!done ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">Question {i + 1} of {QUESTIONS.length}</p>
            <h2 className="mt-2 font-display text-2xl">{QUESTIONS[i].q}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {QUESTIONS[i].choices.map((c, idx) => {
                const correct = picked !== null && idx === QUESTIONS[i].answer;
                const wrong = picked === idx && idx !== QUESTIONS[i].answer;
                return (
                  <button
                    key={idx}
                    onClick={() => choose(idx)}
                    disabled={picked !== null}
                    className={`rounded-lg border-2 p-4 text-left font-mono text-lg transition-colors ${
                      correct ? "border-accent bg-accent/10" : wrong ? "border-destructive bg-destructive/10" : "border-border hover:border-accent"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">You scored</p>
            <p className="font-display text-7xl">{score}/{QUESTIONS.length}</p>
            {!user && (
              <p className="mt-4 text-sm text-muted-foreground">
                <Link to="/login" className="underline">Sign in</Link> to save your score to the leaderboard.
              </p>
            )}
            <Button className="mt-6" onClick={() => { setI(0); setScore(0); setDone(false); setPicked(null); }}>
              Try again
            </Button>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-2xl">Leaderboard</h3>
        <ol className="mt-4 space-y-2">
          {(board ?? []).map((row, idx) => (
            <li key={idx} className="flex items-center justify-between rounded-lg border bg-secondary/40 px-3 py-2 text-sm">
              <span className="flex items-center gap-3">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary font-mono text-xs text-primary-foreground">{idx + 1}</span>
                {row.display_name}
              </span>
              <span className="font-mono">{row.score}/{row.total}</span>
            </li>
          ))}
          {board && board.length === 0 && <p className="text-sm text-muted-foreground">No scores yet — be the first!</p>}
        </ol>
      </Card>
    </div>
  );
}
