import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/simulators/cards")({ component: CardSim });

const SUITS = ["♠", "♥", "♦", "♣"] as const;
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"] as const;

function buildDeck() {
  return SUITS.flatMap((s) => RANKS.map((r) => ({ s, r, red: s === "♥" || s === "♦" })));
}

function CardSim() {
  const [draws, setDraws] = useState<Array<{ s: string; r: string; red: boolean }>>([]);
  const [n, setN] = useState(0);

  const draw = () => {
    const deck = buildDeck();
    const i = Math.floor(Math.random() * deck.length);
    setDraws((d) => [deck[i], ...d].slice(0, 20));
    setN((x) => x + 1);
  };

  const reds = draws.filter((c) => c.red).length;
  const faces = draws.filter((c) => ["J", "Q", "K"].includes(c.r)).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Card Selection</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Draw a random card from a 52-card deck. Theoretical probabilities:
          P(Red) = 26/52 = 0.5, P(Face) = 12/52 ≈ 0.231, P(Ace) = 4/52 ≈ 0.077.
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={draw}>Draw a card</Button>
        <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <Stat label="Total drawn" value={n} />
          <Stat label="Reds" value={reds} />
          <Stat label="Exp. P(Red)" value={n ? (reds / draws.length).toFixed(3) : "—"} />
          <Stat label="Exp. P(Face)" value={n ? (faces / draws.length).toFixed(3) : "—"} />
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Last 20 draws</h3>
        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-7">
          {draws.length === 0 && <p className="col-span-7 text-sm text-muted-foreground">No draws yet — click "Draw a card".</p>}
          {draws.map((c, i) => (
            <div
              key={i}
              className={`flex aspect-[2/3] flex-col items-center justify-between rounded-lg border-2 p-2 font-display text-2xl ${
                c.red ? "border-destructive/60 text-destructive" : "border-foreground/60 text-foreground"
              } bg-background`}
            >
              <span>{c.r}</span>
              <span className="text-3xl">{c.s}</span>
              <span className="rotate-180">{c.r}</span>
            </div>
          ))}
        </div>
      </Card>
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
