import { createFileRoute, Link, Outlet, useNavigate, useParams, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Plus, Trash2, MessageCircle, Sigma } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { createThread, deleteThread, listThreads } from "@/lib/chat.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "AI Tutor — Probabilis" }] }),
  component: ChatLayout,
});

function ChatLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeThreadId = pathname.startsWith("/chat/") ? pathname.split("/chat/")[1] : null;

  const list = useServerFn(listThreads);
  const create = useServerFn(createThread);
  const del = useServerFn(deleteThread);

  const { data: threads = [] } = useQuery({
    queryKey: ["threads"],
    queryFn: () => list(),
    enabled: !!user,
  });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [loading, user, navigate]);

  const newThread = async () => {
    try {
      const t = await create({ data: {} });
      await qc.invalidateQueries({ queryKey: ["threads"] });
      navigate({ to: "/chat/$threadId", params: { threadId: t.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create chat");
    }
  };

  const remove = async (id: string) => {
    try {
      await del({ data: { id } });
      await qc.invalidateQueries({ queryKey: ["threads"] });
      if (activeThreadId === id) navigate({ to: "/chat" });
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (loading || !user) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="grid min-h-screen grid-cols-[280px_1fr] bg-background">
      <aside className="flex flex-col border-r bg-sidebar text-sidebar-foreground">
        <div className="flex items-center justify-between p-4">
          <Link to="/" className="flex items-center gap-2 font-display text-xl"><Sigma className="h-5 w-5" /> Bayes</Link>
        </div>
        <div className="px-3">
          <Button onClick={newThread} className="w-full" size="sm">
            <Plus className="mr-1 h-4 w-4" /> New chat
          </Button>
        </div>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-2">
          {threads.length === 0 && <p className="px-3 text-xs text-muted-foreground">No conversations yet.</p>}
          {threads.map((t) => (
            <div key={t.id} className={`group flex items-center justify-between rounded-md px-2 py-1.5 text-sm ${activeThreadId === t.id ? "bg-sidebar-accent" : "hover:bg-sidebar-accent/60"}`}>
              <Link to="/chat/$threadId" params={{ threadId: t.id }} className="flex-1 truncate">{t.title}</Link>
              <button onClick={() => remove(t.id)} className="opacity-0 transition-opacity group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" /></button>
            </div>
          ))}
        </nav>
        <div className="border-t p-3 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">← Back to site</Link>
        </div>
      </aside>
      <section className="flex h-screen flex-col">
        {activeThreadId ? <Outlet /> : <EmptyChat onNew={newThread} />}
      </section>
    </div>
  );
}

function EmptyChat({ onNew }: { onNew: () => void }) {
  return (
    <div className="grid h-full place-items-center px-6 text-center">
      <div className="max-w-md">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <MessageCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-6 font-display text-4xl">Hi, I'm Bayes.</h2>
        <p className="mt-2 text-muted-foreground">Your AI probability tutor. Ask about formulas, run through worked examples, or get help interpreting a simulation.</p>
        <Button className="mt-6" onClick={onNew} size="lg"><Plus className="mr-2 h-4 w-4" /> Start a new conversation</Button>
      </div>
    </div>
  );
}

// Helpful no-op to silence unused param warnings on subroute
export const _useParams = useParams;
