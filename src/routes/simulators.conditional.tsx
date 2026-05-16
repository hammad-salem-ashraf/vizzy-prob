import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { exportToCsv } from "@/lib/utils";

export const Route = createFileRoute("/simulators/conditional")({ component: CondSim });

const CONDITIONS_A = [
  { id: "sum7", label: "Sum is 7", check: (d1: number, d2: number) => d1 + d2 === 7, prob: "1/6 ≈ 0.1667" },
  { id: "sum8", label: "Sum is 8", check: (d1: number, d2: number) => d1 + d2 === 8, prob: "5/36 ≈ 0.1389" },
  { id: "doubles", label: "Doubles (d1 = d2)", check: (d1: number, d2: number) => d1 === d2, prob: "6/36 = 1/6 ≈ 0.1667" },
  { id: "sumgt7", label: "Sum > 7", check: (d1: number, d2: number) => d1 + d2 > 7, prob: "15/36 ≈ 0.4167" },
];

const CONDITIONS_B = [
  { id: "first3", label: "First die is 3", check: (d1: number, d2: number) => d1 === 3, prob: "1/6 ≈ 0.1667" },
  { id: "firsteven", label: "First die is Even", check: (d1: number, d2: number) => d1 % 2 === 0, prob: "3/6 = 1/2 = 0.5" },
  { id: "firstodd", label: "First die is Odd", check: (d1: number, d2: number) => d1 % 2 !== 0, prob: "3/6 = 1/2 = 0.5" },
];

function CondSim() {
  const [trials, setTrials] = useState(0);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [ab, setAb] = useState(0);

  const [condAId, setCondAId] = useState("sum7");
  const [condBId, setCondBId] = useState("first3");

  const condA = CONDITIONS_A.find(c => c.id === condAId)!;
  const condB = CONDITIONS_B.find(c => c.id === condBId)!;

  const run = (n: number) => {
    let aa = a, bb = b, aabb = ab;
    for (let i = 0; i < n; i++) {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      const eventA = condA.check(d1, d2);
      const eventB = condB.check(d1, d2);
      if (eventA) aa++;
      if (eventB) bb++;
      if (eventA && eventB) aabb++;
    }
    setA(aa); setB(bb); setAb(aabb); setTrials((t) => t + n);
  };

  const reset = () => { setTrials(0); setA(0); setB(0); setAb(0); };

  const expCond = useMemo(() => (b ? ab / b : null), [ab, b]);

  // Compute theoretical P(A|B) accurately based on selected conditions by counting sample space
  const theoreticalProb = useMemo(() => {
    let countB = 0;
    let countAB = 0;
    for (let d1 = 1; d1 <= 6; d1++) {
      for (let d2 = 1; d2 <= 6; d2++) {
        if (condB.check(d1, d2)) {
          countB++;
          if (condA.check(d1, d2)) countAB++;
        }
      }
    }
    return countB > 0 ? (countAB / countB).toFixed(4) : "—";
  }, [condA, condB]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <h2 className="font-display text-3xl">Conditional Probability</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Roll two dice. Set custom conditions for events A and B.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Event A</label>
            <select 
              value={condAId} 
              onChange={(e) => { setCondAId(e.target.value); reset(); }}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              {CONDITIONS_A.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Event B (Given)</label>
            <select 
              value={condBId} 
              onChange={(e) => { setCondBId(e.target.value); reset(); }}
              className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
            >
              {CONDITIONS_B.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-primary px-6 py-4 text-center font-mono text-lg text-primary-foreground">
          P(A | B) = {theoreticalProb}
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={() => run(100)}>+100 rolls</Button>
          <Button onClick={() => run(1000)}>+1000 rolls</Button>
          <Button variant="outline" onClick={reset}>Reset</Button>
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-display text-xl">Live counts</h3>
        <table className="mt-4 w-full text-sm">
          <tbody>
            <Row label="Total trials" value={trials} />
            <Row label={`A: ${condA.label}`} value={a} />
            <Row label={`B: ${condB.label}`} value={b} />
            <Row label="A ∩ B" value={ab} />
            <Row label="Experimental P(A)" value={trials ? (a / trials).toFixed(4) : "—"} />
            <Row label="Experimental P(B)" value={trials ? (b / trials).toFixed(4) : "—"} />
            <Row label="Experimental P(A | B)" value={expCond !== null ? expCond.toFixed(4) : "—"} />
            <Row label="Theoretical P(A | B)" value={theoreticalProb} />
          </tbody>
        </table>
        <Button 
          variant="outline" 
          className="mt-4 w-full"
          onClick={() => {
            const rows = [
              ["Total trials", trials],
              [`A: ${condA.label}`, a],
              [`B: ${condB.label}`, b],
              ["A ∩ B", ab],
              ["Experimental P(A)", trials ? (a / trials).toFixed(4) : "—"],
              ["Experimental P(B)", trials ? (b / trials).toFixed(4) : "—"],
              ["Experimental P(A | B)", expCond !== null ? expCond.toFixed(4) : "—"],
              ["Theoretical P(A | B)", theoreticalProb]
            ];
            exportToCsv("conditional-probability-results.csv", ["Metric", "Value"], rows);
          }}
        >
          Export to Excel (CSV)
        </Button>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <tr className="border-t">
      <td className="py-2 text-muted-foreground">{label}</td>
      <td className="py-2 text-right font-mono">{value}</td>
    </tr>
  );
}
