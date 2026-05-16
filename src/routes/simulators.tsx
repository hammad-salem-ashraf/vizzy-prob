import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Coins, Dice5, Spade, GitBranch } from "lucide-react";

export const Route = createFileRoute("/simulators")({
  head: () => ({
    meta: [
      { title: "Simulators — Probabilis" },
      { name: "description", content: "Interactive coin, dice, card and conditional probability simulators." },
    ],
  }),
  component: SimsLayout,
});

const TABS: Array<{ to: string; label: string; icon: typeof Coins; exact?: boolean }> = [
  { to: "/simulators", label: "Coin", icon: Coins, exact: true },
  { to: "/simulators/dice", label: "Dice", icon: Dice5 },
  { to: "/simulators/cards", label: "Cards", icon: Spade },
  { to: "/simulators/conditional", label: "Conditional", icon: GitBranch },
];

function SimsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <span className="text-xs uppercase tracking-wider text-accent">Simulations</span>
      <h1 className="mt-2 font-display text-5xl">Run thousands of experiments.</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Each simulator computes theoretical probability and runs Monte Carlo trials live in your browser.
      </p>
      <nav className="mt-8 flex flex-wrap gap-2 border-b">
        {TABS.map((t) => {
          const active = t.exact ? pathname === "/simulators" : pathname === t.to;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
                active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
