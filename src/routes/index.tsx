import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Atom, Braces, ChartPie, Coins, Dice5, GraduationCap, LineChart, Sparkles, Sheet, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Probabilis — Interactive Probability Theory" },
      { name: "description", content: "Explore probability theory through simulations, Python, Excel, and an AI tutor. Built for MA80443." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,white,transparent_40%),radial-gradient(circle_at_80%_60%,white,transparent_35%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-[1.2fr_1fr] lg:py-32">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" /> MA80443 · Probability Theory
            </span>
            <h1 className="mt-6 font-display text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Probability,<br />made <em>tangible</em>.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              An interactive lab for understanding core concepts of probability theory.
              Toss thousands of coins, roll dice, deal cards, then compare theory with
              Python and Excel results — all guided by an AI tutor.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                <Link to="/simulators">
                  Start simulating <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
                <Link to="/chat">
                  <MessageCircle className="mr-1.5 h-4 w-4" /> Ask the AI tutor
                </Link>
              </Button>
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-6 text-sm">
              {[
                ["5+", "core concepts"],
                ["4", "interactive simulators"],
                ["3", "methods compared"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-4xl text-white">{n}</dt>
                  <dd className="mt-1 text-white/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="glass rounded-2xl p-6 shadow-elegant">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-foreground/70">Live · Coin toss</span>
                <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs text-foreground">1000 trials</span>
              </div>
              <Formula tex="P(\text{Heads}) = \tfrac{1}{2}" big />
              <div className="mt-6 grid grid-cols-2 gap-3">
                <Stat label="Heads" value="503" />
                <Stat label="Tails" value="497" />
                <Stat label="Experimental" value="0.503" />
                <Stat label="Theoretical" value="0.500" />
              </div>
              <p className="mt-4 text-xs text-foreground/70">
                Law of large numbers: as trials grow, experimental probability approaches the theoretical value.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Concepts */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="text-xs uppercase tracking-wider text-accent">Core curriculum</span>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl">Five concepts. One coherent journey.</h2>
          </div>
          <p className="max-w-md text-muted-foreground">
            Each module pairs a clean theoretical formulation with an executable simulation and a worked example.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CONCEPTS.map((c) => (
            <Card key={c.title} className="bg-card-gradient p-6 transition-all hover:-translate-y-1 hover:shadow-elegant">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                <c.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Methods */}
      <section className="bg-secondary/40">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="font-display text-4xl sm:text-5xl">Three lenses on the same problem.</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Theory tells you what <em>should</em> happen. Experiments, Python and Excel
            show what actually happens — and why they converge.
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <Method icon={Atom} title="Theory" body="Closed-form formulas, axioms, set notation, and worked derivations." />
            <Method icon={Braces} title="Python" body="Monte Carlo simulations and frequency analysis using NumPy & matplotlib." />
            <Method icon={Sheet} title="Excel" body="RAND, COUNTIF, frequency tables and charts — recreate the same results in a spreadsheet." />
          </div>
          <div className="mt-10">
            <Button asChild size="lg">
              <Link to="/comparison">
                <ChartPie className="mr-1.5 h-4 w-4" />
                Open comparison dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="rounded-3xl bg-hero p-10 text-primary-foreground shadow-elegant md:p-16">
          <div className="grid items-end gap-8 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className="font-display text-4xl sm:text-5xl">Ready for your viva?</h2>
              <p className="mt-3 max-w-xl text-white/80">
                Test what you've learned with auto-graded probability questions and climb the
                leaderboard. Or open the AI tutor — Bayes is awake 24/7.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90">
                <Link to="/quiz"><GraduationCap className="mr-1.5 h-4 w-4" /> Take the quiz</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
                <Link to="/chat"><MessageCircle className="mr-1.5 h-4 w-4" /> Open AI tutor</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const CONCEPTS = [
  { icon: LineChart, title: "Assessing Probabilities", body: "From classical to empirical to subjective definitions of probability and when each applies." },
  { icon: Coins, title: "Organizing Events", body: "Sample spaces, set operations, Venn diagrams, and defining probability of events." },
  { icon: Dice5, title: "Independent & Dependent Events", body: "Multiplication rule, with/without replacement, and the subtle role of independence." },
  { icon: Atom, title: "MECE Events", body: "Mutually Exclusive and Collectively Exhaustive events, where probabilities sum perfectly to 1." },
  { icon: ChartPie, title: "Conditional Probability", body: "P(A | B), Bayes' theorem, tree diagrams and tables for filtering events." },
  { icon: Sparkles, title: "Probability Distributions", body: "Discrete and continuous random variables, PMFs, PDFs, and expected value." },
  { icon: Sheet, title: "Distribution Tables", body: "How to read discrete probability tables, Z-tables, and cumulative distribution functions." },
  { icon: LineChart, title: "Experimental vs Theoretical", body: "Law of large numbers, Monte Carlo simulation, and how experimental results approach theoretical values." },
];

function Method({ icon: Icon, title, body }: { icon: typeof Atom; title: string; body: string }) {
  return (
    <Card className="p-6">
      <Icon className="h-6 w-6 text-accent" />
      <h3 className="mt-3 font-display text-2xl">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-background/60 p-3">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl text-foreground">{value}</div>
    </div>
  );
}

function Formula({ tex, big }: { tex: string; big?: boolean }) {
  return (
    <div className={`rounded-lg bg-background/70 px-4 py-3 text-center font-mono text-foreground ${big ? "text-2xl" : "text-base"}`}>
      {tex}
    </div>
  );
}
