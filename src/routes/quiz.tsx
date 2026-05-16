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

import { Slider } from "@/components/ui/slider";

const ALL_QUESTIONS = [
  { q: "Toss two coins. P(both heads)?", choices: ["1/2", "1/4", "1/3", "1/8"], answer: 1 },
  { q: "Roll a die. P(prime number)?", choices: ["1/6", "1/2", "1/3", "2/3"], answer: 1 },
  { q: "Draw a card. P(red OR face)?", choices: ["26/52", "32/52", "28/52", "20/52"], answer: 1 },
  { q: "Two dice. P(sum = 8)?", choices: ["5/36", "1/6", "1/8", "6/36"], answer: 0 },
  { q: "Given card is red, P(it is a heart)?", choices: ["1/4", "1/2", "13/52", "1/13"], answer: 1 },
  { q: "Flip 3 coins. P(exactly 2 heads)?", choices: ["1/8", "3/8", "1/2", "5/8"], answer: 1 },
  { q: "P(A)=0.4, P(B)=0.5, A,B indep. P(A∩B)?", choices: ["0.9", "0.2", "0.1", "0.4"], answer: 1 },
  { q: "Draw 2 cards w/o replace. P(both Aces)?", choices: ["1/169", "1/221", "4/52", "3/51"], answer: 1 },
  { q: "P(A)=0.3, P(B)=0.6, mut. excl. P(A∪B)?", choices: ["0.9", "0.18", "0.5", "1.0"], answer: 0 },
  { q: "Two dice. P(doubles)?", choices: ["1/6", "1/12", "1/36", "1/2"], answer: 0 },
  { q: "Roll a die. P(even|prime)?", choices: ["1/2", "1/3", "1/6", "0"], answer: 1 },
  { q: "Pick a month. P(starts with J)?", choices: ["1/3", "1/4", "1/6", "1/12"], answer: 1 },
];

function Quiz() {
  const { user } = useAuth();
  
  const [quizState, setQuizState] = useState<'setup' | 'playing' | 'done'>('setup');
  const [numQuestions, setNumQuestions] = useState(5);
  const [activeQuestions, setActiveQuestions] = useState<typeof ALL_QUESTIONS>([]);
  
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const startQuiz = () => {
    const shuffled = [...ALL_QUESTIONS].sort(() => 0.5 - Math.random());
    setActiveQuestions(shuffled.slice(0, numQuestions));
    setI(0);
    setScore(0);
    setPicked(null);
    setQuizState('playing');
  };

  const choose = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === activeQuestions[i].answer) setScore((s) => s + 1);
    setTimeout(() => {
      if (i + 1 >= activeQuestions.length) setQuizState('done');
      else { setI((x) => x + 1); setPicked(null); }
    }, 800);
  };

  useEffect(() => {
    if (quizState === 'done' && user) {
      (async () => {
        const name = user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "Anonymous";
        const { error } = await supabase.from("quiz_scores").insert({
          user_id: user.id, display_name: name, score, total: activeQuestions.length,
        });
        if (error) toast.error("Could not save score");
        else toast.success("Score saved to leaderboard!");
      })();
    }
  }, [quizState, user, score, activeQuestions.length]);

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
        
        {quizState === 'setup' && (
          <div className="mt-8">
            <h2 className="font-display text-2xl">How many questions?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Select the length of your quiz session.</p>
            <div className="mt-6 flex items-center gap-6">
              <Slider 
                min={1} 
                max={ALL_QUESTIONS.length} 
                step={1} 
                value={[numQuestions]} 
                onValueChange={(v) => setNumQuestions(v[0])} 
                className="max-w-[200px]" 
              />
              <span className="font-mono text-xl">{numQuestions}</span>
            </div>
            <Button size="lg" className="mt-8" onClick={startQuiz}>Start Quiz</Button>
          </div>
        )}

        {quizState === 'playing' && (
          <div className="mt-8">
            <p className="text-sm text-muted-foreground">Question {i + 1} of {activeQuestions.length}</p>
            <h2 className="mt-2 font-display text-2xl">{activeQuestions[i].q}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {activeQuestions[i].choices.map((c, idx) => {
                const correct = picked !== null && idx === activeQuestions[i].answer;
                const wrong = picked === idx && idx !== activeQuestions[i].answer;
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
          </div>
        )}
        
        {quizState === 'done' && (
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">You scored</p>
            <p className="font-display text-7xl">{score}/{activeQuestions.length}</p>
            {!user && (
              <p className="mt-4 text-sm text-muted-foreground">
                <Link to="/login" className="underline">Sign in</Link> to save your score to the leaderboard.
              </p>
            )}
            <Button className="mt-6" onClick={() => setQuizState('setup')}>
              Play again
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
