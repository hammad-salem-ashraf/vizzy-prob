import { Link } from "@tanstack/react-router";
import { Sigma, MessageCircle, LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Home" },
  { to: "/theory", label: "Theory" },
  { to: "/simulators", label: "Simulators" },
  { to: "/comparison", label: "Comparison" },
  { to: "/quiz", label: "Quiz" },
  { to: "/resources", label: "Python & Excel" },
  { to: "/solver", label: "Solver" },
];

export function Navbar() {
  const { user, signOut, loading } = useAuth();
  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Sigma className="h-5 w-5" />
          </span>
          <span>Probabilis</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "rounded-md px-3 py-2 text-sm font-semibold text-foreground bg-secondary" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/chat">
              <MessageCircle className="mr-1.5 h-4 w-4" />
              AI Tutor
            </Link>
          </Button>
          {!loading && user ? (
            <Button size="sm" variant="ghost" onClick={() => signOut()}>
              <LogOut className="h-4 w-4" />
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link to="/login">
                <LogIn className="mr-1.5 h-4 w-4" />
                Sign in
              </Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-secondary/50">
      <div className="mx-auto max-w-7xl px-6 py-10 text-sm text-muted-foreground">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="mb-2 flex items-center gap-2 font-display text-xl text-foreground">
              <Sigma className="h-5 w-5" /> Probabilis
            </div>
            <p>
              An interactive educational system for exploring core concepts in
              Probability Theory through simulation, Python, and Excel.
            </p>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-foreground">Learn</h4>
            <ul className="space-y-1.5">
              <li><Link to="/theory" className="hover:text-foreground">Theory & formulas</Link></li>
              <li><Link to="/simulators" className="hover:text-foreground">Run simulations</Link></li>
              <li><Link to="/comparison" className="hover:text-foreground">Compare methods</Link></li>
              <li><Link to="/quiz" className="hover:text-foreground">Take the quiz</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-foreground">Project</h4>
            <p>MA80443 — Probability Theory</p>
            <p>University coursework · final-year evaluation</p>
            <p className="mt-2">Built with HTML, CSS, TypeScript, Python & Excel.</p>
          </div>
        </div>
        <div className="mt-8 border-t pt-4 text-xs">
          © {new Date().getFullYear()} Probabilis — Educational use.
        </div>
      </div>
    </footer>
  );
}
