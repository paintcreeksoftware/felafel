import { useEffect, useState } from "react";
import { ChatSidebar } from "@felafel/desktop/components/chat-sidebar";
import { ChatThread, type ChatMessage } from "@felafel/desktop/components/chat-thread";
import { OrchestratorLabel, type Status } from "@felafel/desktop/components/orchestrator-label";
import { WorkersList } from "@felafel/desktop/components/workers-list";
import { makeClient, type Worker } from "@felafel/desktop/orchestrator";
import { TailscalePill } from "@felafel/tailscale/ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@felafel/ui/components/ui/alert-dialog";
import { Separator } from "@felafel/ui/components/ui/separator";
import { SidebarProvider, SidebarTrigger } from "@felafel/ui/components/ui/sidebar";

/**
 * Cadence for re-polling `GET /workers`. The orchestrator's heartbeat sweep
 * runs every 30s (apps/orchestrator/src/index.ts), so 5s on the renderer
 * side picks up newly-registered workers and stale-flag transitions
 * promptly without flooding the loopback HTTP path.
 */
const WORKERS_POLL_MS = 5_000;

/** HTTP status literals used in the Worker forget flow. */
const STATUS_NO_CONTENT = 204;
const STATUS_CONFLICT = 409;

/** Degradation shape from `OrchestratorStatus.ready.degradations.tailnetServe`. */
interface TailnetServeDegradation {
  reason: string;
  remediation?: string;
}

/**
 * Top-level renderer component: subscribes to orchestrator status +
 * worker registry IPC channels, slots the Tailscale pill, and
 * renders the three view-pieces (OrchestratorLabel, WorkersList,
 * StatusPill) into the app shell.
 * @returns the renderer root JSX
 */
export default function App() {
  const [status, setStatus] = useState<Status>("unknown");
  const [orchUrl, setOrchUrl] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [tailnetServeDegradation, setTailnetServeDegradation] =
    useState<TailnetServeDegradation | null>(null);
  const [workers, setWorkers] = useState<Worker[] | null>(null);
  const [workersError, setWorkersError] = useState<string | null>(null);
  // `workerToForget` doubles as the AlertDialog's `open` signal —
  // null = closed; a Worker = open, pinned to that row. Setting it
  // back to null on either Cancel or successful Forget closes the
  // dialog without a separate flag.
  const [workerToForget, setWorkerToForget] = useState<Worker | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  /**
   * Issue DELETE /workers/:id for the previously-confirmed worker.
   * 204 is the success path; the next poll cycle (≤5s) drops the row.
   * 409 surfaces the orchestrator's "still has live runs" guard back
   * to the user as an inline error.
   * @param worker - the worker to forget
   */
  async function forgetWorker(worker: Worker): Promise<void> {
    if (!orchUrl) {
      return;
    }
    try {
      const client = makeClient(orchUrl);
      const res = await client.workers[":id"].$delete({
        param: { id: worker.id },
      });
      if (res.status === STATUS_NO_CONTENT) {
        setWorkersError(null);
        return;
      }
      if (res.status === STATUS_CONFLICT) {
        const body = (await res.json()) as { message: string };
        setWorkersError(body.message);
        return;
      }
      setWorkersError(`DELETE /workers ${res.status.toString()}`);
    } catch (error) {
      setWorkersError(error instanceof Error ? error.message : String(error));
    }
  }

  useEffect(() => {
    const unsubscribe = window.api.onOrchestratorStatus((next) => {
      setStatus(next.kind);
      if (next.kind === "ready") {
        setOrchUrl(next.url);
        setStatusError(null);
        setTailnetServeDegradation(next.degradations?.tailnetServe ?? null);
      } else if (next.kind === "error") {
        setStatusError(next.message);
      }
    });
    // Recover the latest cached status so an "error" or "ready" broadcast
    // that fired before the window mounted still lands in our state. Live
    // updates after this point arrive via the subscription above.
    void (async () => {
      const cached = await window.api.orchestratorStatus();
      setStatus(cached.kind);
      if (cached.kind === "ready") {
        setOrchUrl(cached.url);
        setTailnetServeDegradation(cached.degradations?.tailnetServe ?? null);
      } else if (cached.kind === "error") {
        setStatusError(cached.message);
      }
    })();
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!orchUrl) {return () => { /* no orchestrator URL yet — nothing to clean up */ };}
    const client = makeClient(orchUrl);
    let cancelled = false;
    const fetchWorkers = async () => {
      try {
        const res = await client.workers.$get();
        if (!res.ok) {throw new Error(`GET /workers ${res.status}`);}
        const next = (await res.json()) as Worker[];
        // Drop the result if the effect was torn down (orchUrl changed or
        // unmount) while the request was in flight — otherwise the late
        // resolve would clobber state owned by the next effect run.
        if (cancelled) {return;}
        setWorkers(next);
        setWorkersError(null);
      } catch (error) {
        if (cancelled) {return;}
        setWorkersError(error instanceof Error ? error.message : String(error));
      }
    };
    void fetchWorkers();
    const interval = setInterval(() => {
      void fetchWorkers();
    }, WORKERS_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [orchUrl]);

  const chatTitle = messages[0]?.text ?? "New chat";

  return (
    <SidebarProvider className="h-screen min-h-0 bg-background font-sans text-foreground">
      <ChatSidebar
        chatTitle={chatTitle}
        onNewChat={() => { setMessages([]); }}
        footer={
          <>
            <section className="text-muted-foreground">
              <h2 className="mb-2 text-xs font-medium">Workers</h2>
              <WorkersList
                workers={workers}
                workersError={workersError}
                onForget={setWorkerToForget}
              />
            </section>
            <p className="text-xs text-muted-foreground">
              Orchestrator:{" "}
              <OrchestratorLabel statusError={statusError} status={status} orchUrl={orchUrl} />
            </p>
          </>
        }
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="flex-1 truncate text-base font-semibold">{chatTitle}</h1>
          <TailscalePill tailnetServeDegradation={tailnetServeDegradation} />
        </header>
        <ChatThread
          messages={messages}
          onSend={(text) => {
            setMessages((prev) => [...prev, { id: crypto.randomUUID(), text }]);
          }}
        />
      </main>
      <AlertDialog
        open={workerToForget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setWorkerToForget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Forget worker?</AlertDialogTitle>
            <AlertDialogDescription>
              {workerToForget
                ? `"${workerToForget.hostname}" will be permanently removed from the orchestrator's database. The worker daemon can re-register if it heartbeats again.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = workerToForget;
                setWorkerToForget(null);
                if (target) {
                  void forgetWorker(target);
                }
              }}
            >
              Forget
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
}
