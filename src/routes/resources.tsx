import { createFileRoute } from "@tanstack/react-router";
import { Download, FileCode, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Python & Excel Resources — Probabilis" },
      { name: "description", content: "Downloadable Python Monte Carlo scripts and Excel walk-throughs." },
    ],
  }),
  component: Resources,
});

const PY = `# probability_lab.py
# Beginner-friendly probability simulations.
import random
from collections import Counter

def coin_toss(n=1000):
    flips = [random.choice(['H', 'T']) for _ in range(n)]
    c = Counter(flips)
    print(f"Heads={c['H']}  Tails={c['T']}  P(H)={c['H']/n:.4f}")

def dice_roll(n=6000):
    rolls = [random.randint(1, 6) for _ in range(n)]
    c = Counter(rolls)
    for face in range(1, 7):
        print(f"Face {face}: {c[face]:>5}  P={c[face]/n:.4f}  (theory 0.1667)")

def conditional_two_dice(n=10000):
    # P(sum=7 | first die = 3)
    b = ab = 0
    for _ in range(n):
        d1, d2 = random.randint(1,6), random.randint(1,6)
        if d1 == 3:
            b += 1
            if d1 + d2 == 7: ab += 1
    print(f"P(A|B) experimental = {ab/b:.4f}  (theory 0.1667)")

def menu():
    while True:
        print("\\n1) Coin toss  2) Dice  3) Conditional  q) Quit")
        choice = input("> ").strip().lower()
        if choice == '1': coin_toss(int(input("Trials: ") or 1000))
        elif choice == '2': dice_roll(int(input("Trials: ") or 6000))
        elif choice == '3': conditional_two_dice(int(input("Trials: ") or 10000))
        elif choice == 'q': break

if __name__ == "__main__":
    menu()
`;

const EXCEL = `# Excel Probability Walk-through

## Generate random dice rolls
=RANDBETWEEN(1, 6)

## Count outcomes
=COUNTIF(A2:A1001, 6)

## Experimental probability
=COUNTIF(A2:A1001, 6) / COUNT(A2:A1001)

## Coin toss simulation (Heads=0, Tails=1)
=IF(RAND() < 0.5, "H", "T")

## Conditional probability
P(A | B) = COUNTIFS(eventA_range, "TRUE", eventB_range, "TRUE") / COUNTIF(eventB_range, "TRUE")

## Frequency distribution
Use FREQUENCY({data}, {bins}) entered as an array formula.

## Chart it
Highlight your frequency table → Insert → Recommended Charts → Bar / Column.
`;

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

function Resources() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <span className="text-xs uppercase tracking-wider text-accent">Resources</span>
      <h1 className="mt-2 font-display text-5xl">Python & Excel companion files.</h1>
      <p className="mt-3 text-muted-foreground">
        The same experiments you see in the browser, ported to Python and Excel — perfect for your report.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <FileCode className="h-8 w-8 text-accent" />
          <h2 className="mt-3 font-display text-2xl">probability_lab.py</h2>
          <p className="mt-2 text-sm text-muted-foreground">Menu-driven Python script with three Monte Carlo simulations.</p>
          <pre className="mt-4 max-h-72 overflow-auto rounded-lg bg-primary p-4 text-xs text-primary-foreground">{PY}</pre>
          <Button className="mt-4" onClick={() => download("probability_lab.py", PY, "text/x-python")}>
            <Download className="mr-2 h-4 w-4" /> Download .py
          </Button>
        </Card>
        <Card className="p-6">
          <FileSpreadsheet className="h-8 w-8 text-accent" />
          <h2 className="mt-3 font-display text-2xl">excel_walkthrough.md</h2>
          <p className="mt-2 text-sm text-muted-foreground">Step-by-step Excel formulas to recreate every simulation in a spreadsheet.</p>
          <pre className="mt-4 max-h-72 overflow-auto rounded-lg bg-primary p-4 text-xs text-primary-foreground">{EXCEL}</pre>
          <Button className="mt-4" onClick={() => download("excel_walkthrough.md", EXCEL, "text/markdown")}>
            <Download className="mr-2 h-4 w-4" /> Download .md
          </Button>
        </Card>
      </div>
    </div>
  );
}
