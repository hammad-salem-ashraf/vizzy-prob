import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/theory")({
  head: () => ({
    meta: [
      { title: "Theory & Formulas — Probabilis" },
      { name: "description", content: "Core probability theory concepts: definitions, formulas, worked examples." },
    ],
  }),
  component: Theory,
});

const SECTIONS = [
  {
    title: "1. Assessing Probabilities",
    body: "Probability quantifies uncertainty on a scale from 0 (impossible) to 1 (certain).",
    formula: "P(E) = \\dfrac{\\text{Number of favorable outcomes}}{\\text{Total number of outcomes}}",
    example: "A die has 6 outcomes. P(rolling a 4) = 1/6 ≈ 0.1667.",
  },
  {
    title: "2. Organizing Events",
    body: "Events live in a sample space S. Use unions (∪), intersections (∩) and complements (Aᶜ).",
    formula: "A \\cup B, \\quad A \\cap B, \\quad A^c",
    example: "Drawing a King or a Heart. King ∩ Heart = King of Hearts.",
  },
  {
    title: "3. Probability of Events",
    body: "Calculating the probability of combined events using the addition rule.",
    formula: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
    example: "Drawing a King or a Heart: 4/52 + 13/52 − 1/52 = 16/52 ≈ 0.308.",
  },
  {
    title: "4. MECE Events",
    body: "Mutually Exclusive (cannot happen at the same time) and Collectively Exhaustive (at least one must happen).",
    formula: "P(A \\cap B) = 0 \\quad \\text{and} \\quad \\sum_{i} P(E_i) = 1",
    example: "Coin toss: Heads and Tails are MECE. P(H ∩ T) = 0, P(H) + P(T) = 1.",
  },
  {
    title: "5. Independent & Dependent Events",
    body: "Independent: One event does not affect the other. Dependent: Outcomes affect each other.",
    formula: "P(A \\cap B) = P(A) \\cdot P(B) \\quad \\text{(Independent)}",
    example: "Independent: Two coin tosses. Dependent: Drawing two cards without replacement.",
  },
  {
    title: "6. Conditional Probability",
    body: "The probability of A given that B has occurred.",
    formula: "P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}",
    example: "Given a card is red, probability it is a heart: (13/52)/(26/52) = 1/2.",
  },
  {
    title: "7. Bayes' Theorem",
    body: "Reverses the conditional — given the effect, infer the cause.",
    formula: "P(A \\mid B) = \\dfrac{P(B \\mid A)\\,P(A)}{P(B)}",
    example: "Used everywhere from medical testing to spam filters.",
  },
  {
    title: "8. Probability Distributions",
    body: "Describes how probabilities are distributed over values of a random variable (PMF for discrete, PDF for continuous).",
    formula: "\\sum P(X=x) = 1 \\quad \\text{or} \\quad \\int f(x)dx = 1",
    example: "Binomial distribution for 3 coin tosses: P(X=0)=1/8, P(X=1)=3/8, P(X=2)=3/8, P(X=3)=1/8.",
  },
  {
    title: "9. Distribution Tables",
    body: "Tabular representation of distributions, such as discrete probability tables or the Standard Normal Z-table.",
    formula: "F(x) = P(X \\le x)",
    example: "A Z-table shows P(Z ≤ 1.96) ≈ 0.975 for the standard normal distribution.",
  },
  {
    title: "10. Experimental vs Theoretical Probability",
    body: "Theoretical probability is expected based on math; experimental is observed via trials. Law of Large Numbers connects them.",
    formula: "P_{exp}(E) = \\dfrac{\\text{Number of times event occurred}}{\\text{Total number of trials}}",
    example: "Tossing a coin 1000 times yielded 503 heads. Experimental P = 0.503. Theoretical P = 0.5.",
  },
];

function Theory() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <span className="text-xs uppercase tracking-wider text-accent">Theory</span>
      <h1 className="mt-2 font-display text-5xl">Formulas you actually use.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        The six building blocks of probability theory — each with the formal definition,
        the formula, and a worked example you can verify on the simulators.
      </p>

      <div className="mt-12 space-y-6">
        {SECTIONS.map((s) => (
          <Card key={s.title} className="bg-card-gradient p-8">
            <h2 className="font-display text-3xl">{s.title}</h2>
            <p className="mt-2 text-muted-foreground">{s.body}</p>
            <div className="mt-5 overflow-x-auto rounded-lg bg-primary px-6 py-5 text-center font-mono text-lg text-primary-foreground">
              {s.formula}
            </div>
            <p className="mt-4 text-sm">
              <span className="font-semibold">Worked example:</span> {s.example}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
