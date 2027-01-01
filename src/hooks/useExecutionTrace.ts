/**
 * useExecutionTrace - owns the list of executions and the live progressive
 * reveal of their events.
 *
 * An "execution" models one agent turn as it flows through the stack:
 *   React (Frontend) -> C# API -> Python Agent -> [MCP -> PostgreSQL]* -> reply
 *
 * The request is genuinely a single blocking POST to /api/v1/agent/turns, so
 * the backend tracing mechanism is untouched. We derive the trace from the
 * real request lifecycle (dispatch -> in-flight -> response) and the real
 * tool invocations returned by the turn, revealing steps progressively so it
 * feels like watching the architecture execute live.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  Execution,
  ExecutionComponentId,
  ExecutionEvent,
  ToolInvocation,
} from '../types';

// Reveal timing (ms). Kept short so the timeline feels responsive.
const REVEAL_DISPATCH_TO_API = 450;
const REVEAL_API_TO_AGENT = 450;
const TAIL_STAGGER = 320;
const REVEAL_UI_STEP = 260;

/**
 * Describes a direct React -> C# API -> PostgreSQL operation (no agent / MCP),
 * used to trace plain dashboard actions such as creating or listing tickets.
 */
export interface ApiCallSpec {
  /** Title shown in the execution list. */
  title: string;
  /** Label for the initial React step (defaults to "Dispatch request"). */
  requestLabel?: string;
  /** Label for the C# API step, e.g. "POST /api/v1/tickets". */
  apiLabel: string;
  apiDetail?: string;
  /** Label for the PostgreSQL step, e.g. 'INSERT INTO "Tickets"'. */
  dbLabel: string;
  dbDetail?: string;
  /** Label for the final React render step (defaults to "Update dashboard"). */
  renderLabel?: string;
}

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function titleFromMessage(message: string): string {
  const trimmed = message.trim().replace(/\s+/g, ' ');
  if (trimmed.length <= 48) return trimmed || 'Agent turn';
  return `${trimmed.slice(0, 48)}…`;
}

/** Translate an MCP tool name into a representative SQL operation. */
function sqlForTool(toolName: string): { title: string; detail: string } {
  switch (toolName) {
    case 'create_ticket':
      return { title: 'INSERT INTO "Tickets"', detail: 'Persist a new support ticket row' };
    case 'list_tickets':
      return { title: 'SELECT * FROM "Tickets"', detail: 'Query tickets with optional filters' };
    case 'get_ticket':
      return { title: 'SELECT * FROM "Tickets" WHERE "Id" = $1', detail: 'Fetch a single ticket by id' };
    case 'update_ticket_status':
      return { title: 'UPDATE "Tickets" SET "Status"', detail: 'Update a ticket status' };
    default:
      return { title: 'SQL query', detail: 'Database operation' };
  }
}

function makeEvent(
  component: ExecutionComponentId,
  title: string,
  opts: Partial<Omit<ExecutionEvent, 'id' | 'component' | 'title'>> = {}
): ExecutionEvent {
  return {
    id: uid(),
    component,
    title,
    detail: opts.detail,
    args: opts.args,
    result: opts.result,
    status: opts.status ?? 'pending',
    revealed: opts.revealed ?? false,
    startedAt: opts.startedAt ?? null,
    durationMs: opts.durationMs ?? null,
  };
}

export interface UseExecutionTrace {
  executions: Execution[];
  selectedId: string | null;
  selectExecution: (id: string) => void;
  startExecution: (input: { conversationId: string; message: string }) => string;
  completeExecution: (id: string, toolInvocations: ToolInvocation[]) => void;
  failExecution: (id: string, message: string) => void;
  /**
   * Wrap a direct dashboard API call so it appears in the Live Trace as a
   * React -> C# API -> PostgreSQL -> React pipeline. Returns the task's result
   * (and rethrows its error) so callers use it transparently.
   */
  traceApiCall: <T>(spec: ApiCallSpec, task: () => Promise<T>) => Promise<T>;
}

export function useExecutionTrace(): UseExecutionTrace {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Pending timers per execution, so we can clean them up.
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>[]>>(new Map());

  const addTimer = useCallback((execId: string, handle: ReturnType<typeof setTimeout>) => {
    const list = timersRef.current.get(execId) ?? [];
    list.push(handle);
    timersRef.current.set(execId, list);
  }, []);

  const clearTimers = useCallback((execId: string) => {
    const list = timersRef.current.get(execId);
    if (list) {
      list.forEach(clearTimeout);
      timersRef.current.delete(execId);
    }
  }, []);

  // Clean up every pending timer on unmount.
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((list) => list.forEach(clearTimeout));
      timers.clear();
    };
  }, []);

  /** Immutably update one execution by id. */
  const patchExecution = useCallback(
    (id: string, updater: (exec: Execution) => Execution) => {
      setExecutions((prev) =>
        prev.map((exec) => (exec.id === id ? updater(exec) : exec))
      );
    },
    []
  );

  /** Immutably update one event within an execution. */
  const patchEvent = useCallback(
    (execId: string, eventId: string, updater: (ev: ExecutionEvent) => ExecutionEvent) => {
      patchExecution(execId, (exec) => ({
        ...exec,
        events: exec.events.map((ev) => (ev.id === eventId ? updater(ev) : ev)),
      }));
    },
    [patchExecution]
  );

  const selectExecution = useCallback((id: string) => setSelectedId(id), []);

  const startExecution = useCallback(
    ({ conversationId, message }: { conversationId: string; message: string }) => {
      const now = Date.now();

      const dispatchEvent = makeEvent('frontend', 'Dispatch turn request', {
        detail: 'User message captured in the React client and sent to the API',
        status: 'running',
        revealed: true,
        startedAt: now,
      });
      const apiEvent = makeEvent('api', 'POST /api/v1/agent/turns', {
        detail: 'ASP.NET Core API validates the request and forwards it to the agent',
      });
      const agentEvent = makeEvent('agent', 'Route intent & orchestrate turn', {
        detail: 'Python agent selects the ticket-tool or RAG knowledge workflow',
      });

      const execution: Execution = {
        id: uid(),
        conversationId,
        title: titleFromMessage(message),
        status: 'running',
        startedAt: now,
        completedAt: null,
        events: [dispatchEvent, apiEvent, agentEvent],
      };

      setExecutions((prev) => [execution, ...prev]);
      setSelectedId(execution.id);

      // Reveal API step, completing the dispatch step.
      addTimer(
        execution.id,
        setTimeout(() => {
          const t = Date.now();
          patchExecution(execution.id, (exec) => ({
            ...exec,
            events: exec.events.map((ev) => {
              if (ev.id === dispatchEvent.id) {
                return {
                  ...ev,
                  status: 'completed',
                  durationMs: ev.startedAt != null ? t - ev.startedAt : null,
                };
              }
              if (ev.id === apiEvent.id) {
                return { ...ev, status: 'running', revealed: true, startedAt: t };
              }
              return ev;
            }),
          }));
        }, REVEAL_DISPATCH_TO_API)
      );

      // Reveal Agent step, completing the API step. Agent stays running until
      // the real response arrives (completeExecution / failExecution).
      addTimer(
        execution.id,
        setTimeout(() => {
          const t = Date.now();
          patchExecution(execution.id, (exec) => ({
            ...exec,
            events: exec.events.map((ev) => {
              if (ev.id === apiEvent.id) {
                return {
                  ...ev,
                  status: 'completed',
                  durationMs: ev.startedAt != null ? t - ev.startedAt : null,
                };
              }
              if (ev.id === agentEvent.id) {
                return { ...ev, status: 'running', revealed: true, startedAt: t };
              }
              return ev;
            }),
          }));
        }, REVEAL_DISPATCH_TO_API + REVEAL_API_TO_AGENT)
      );

      return execution.id;
    },
    [addTimer, patchExecution]
  );

  const completeExecution = useCallback(
    (id: string, toolInvocations: ToolInvocation[]) => {
      clearTimers(id);
      const now = Date.now();

      // Build the tail of the pipeline from the real tool invocations.
      const tail: ExecutionEvent[] = [];

      // A conversational response (greeting, clarification, missing ticket
      // fields) intentionally has no MCP/DB steps. Make that decision visible
      // instead of leaving viewers wondering whether tracing missed something.
      if (toolInvocations.length === 0) {
        tail.push(
          makeEvent('agent', 'No tool operation required', {
            detail:
              'The agent resolved this turn conversationally; MCP and PostgreSQL were not invoked',
            status: 'completed',
          })
        );
      }

      for (const tool of toolInvocations) {
        const failed = /error|fail|blocked|required|unavailable/i.test(tool.resultSummary);

        if (tool.toolName === 'rag_search') {
          tail.push(
            makeEvent('rag', 'POST /api/v1/search', {
              detail: failed
                ? 'RAG Vectorial could not retrieve project context'
                : 'Embed the question and retrieve relevant project documentation',
              args: tool.arguments,
              result: tool.resultSummary,
              status: failed ? 'failed' : 'completed',
            })
          );
          tail.push(
            makeEvent('postgres', failed ? 'pgvector search · not completed' : 'pgvector cosine similarity search', {
              detail: failed
                ? 'No vector result was confirmed because the RAG request failed'
                : 'Rank active README chunks by vector similarity',
              status: failed ? 'failed' : 'completed',
            })
          );
          continue;
        }

        tail.push(
          makeEvent('mcp', tool.toolName, {
            detail: failed
              ? 'MCP tool returned an error; no successful operation was confirmed'
              : 'MCP server exposes the API operation as a callable tool',
            args: tool.arguments,
            result: tool.resultSummary,
            status: failed ? 'failed' : 'completed',
          })
        );
        const sql = sqlForTool(tool.toolName);
        tail.push(
          makeEvent(
            'postgres',
            failed ? `${sql.title} · not completed` : sql.title,
            {
              detail: failed
                ? 'No database change was confirmed because the tool operation failed'
                : sql.detail,
              status: failed ? 'failed' : 'completed',
            }
          )
        );
      }
      tail.push(
        makeEvent('agent', 'Compose natural-language reply', {
          detail: 'Agent turns tool results into a human-readable answer',
          status: 'completed',
        })
      );
      tail.push(
        makeEvent('frontend', 'Render response', {
          detail: 'React renders the reply and this execution trace',
          status: 'completed',
        })
      );

      // Mark the agent reasoning step complete, append the (hidden) tail, and
      // provisionally flag the execution completed so the header duration is
      // accurate. Tail events reveal progressively for the live feel.
      patchExecution(id, (exec) => {
        const anyFailed = tail.some((e) => e.status === 'failed');
        const events = exec.events.map((ev) =>
          ev.component === 'agent' && ev.status === 'running'
            ? {
                ...ev,
                status: 'completed' as const,
                durationMs: ev.startedAt != null ? now - ev.startedAt : null,
              }
            : ev
        );
        return {
          ...exec,
          status: anyFailed ? 'failed' : 'completed',
          completedAt: now,
          error: anyFailed ? 'One or more operations reported an error' : undefined,
          events: [...events, ...tail],
        };
      });

      // Progressively reveal each tail event.
      tail.forEach((ev, index) => {
        addTimer(
          id,
          setTimeout(() => {
            patchEvent(id, ev.id, (cur) => ({ ...cur, revealed: true }));
          }, TAIL_STAGGER * (index + 1))
        );
      });
    },
    [addTimer, clearTimers, patchEvent, patchExecution]
  );

  const failExecution = useCallback(
    (id: string, message: string) => {
      clearTimers(id);
      const now = Date.now();
      patchExecution(id, (exec) => ({
        ...exec,
        status: 'failed',
        completedAt: now,
        error: message,
        events: exec.events.map((ev) =>
          ev.status === 'running'
            ? {
                ...ev,
                status: 'failed',
                durationMs: ev.startedAt != null ? now - ev.startedAt : null,
              }
            : ev
        ),
      }));
    },
    [clearTimers, patchExecution]
  );

  const traceApiCall = useCallback(
    <T,>(spec: ApiCallSpec, task: () => Promise<T>): Promise<T> => {
      const start = Date.now();

      const requestEvent = makeEvent('frontend', spec.requestLabel ?? 'Dispatch request', {
        detail: 'React client issues the request to the API',
        status: 'running',
        revealed: true,
        startedAt: start,
      });
      const apiEvent = makeEvent('api', spec.apiLabel, {
        detail: spec.apiDetail ?? 'ASP.NET Core API handles the request',
      });
      const dbEvent = makeEvent('postgres', spec.dbLabel, { detail: spec.dbDetail });
      const renderEvent = makeEvent('frontend', spec.renderLabel ?? 'Update dashboard', {
        detail: 'React updates the UI with the result',
      });

      const execId = uid();
      const execution: Execution = {
        id: execId,
        conversationId: 'dashboard',
        title: spec.title,
        status: 'running',
        startedAt: start,
        completedAt: null,
        events: [requestEvent, apiEvent, dbEvent, renderEvent],
      };

      setExecutions((prev) => [execution, ...prev]);
      setSelectedId(execId);

      // Reveal the API step shortly after dispatch. The API step stays running
      // until the real call settles, mirroring the agent pipeline.
      addTimer(
        execId,
        setTimeout(() => {
          const t = Date.now();
          patchExecution(execId, (exec) => ({
            ...exec,
            events: exec.events.map((ev) => {
              if (ev.id === requestEvent.id && ev.status === 'running') {
                return {
                  ...ev,
                  status: 'completed',
                  durationMs: ev.startedAt != null ? t - ev.startedAt : null,
                };
              }
              if (ev.id === apiEvent.id && ev.status === 'pending') {
                return { ...ev, status: 'running', revealed: true, startedAt: t };
              }
              return ev;
            }),
          }));
        }, REVEAL_UI_STEP)
      );

      const settle = (ok: boolean, errMsg?: string) => {
        clearTimers(execId);
        const end = Date.now();
        patchExecution(execId, (exec) => {
          const events = exec.events.map((ev) => {
            if (ev.id === requestEvent.id) {
              return ev.status === 'completed'
                ? ev
                : {
                    ...ev,
                    status: 'completed' as const,
                    revealed: true,
                    durationMs: ev.startedAt != null ? end - ev.startedAt : null,
                  };
            }
            if (ev.id === apiEvent.id) {
              const startedAt = ev.startedAt ?? start;
              return {
                ...ev,
                revealed: true,
                startedAt,
                status: ok ? ('completed' as const) : ('failed' as const),
                durationMs: end - startedAt,
              };
            }
            return ev;
          });
          return {
            ...exec,
            status: ok ? 'completed' : 'failed',
            completedAt: end,
            error: ok ? undefined : errMsg,
            events,
          };
        });

        // On success, reveal the DB + render steps progressively.
        if (ok) {
          [dbEvent, renderEvent].forEach((ev, index) => {
            addTimer(
              execId,
              setTimeout(() => {
                patchEvent(execId, ev.id, (cur) => ({
                  ...cur,
                  revealed: true,
                  status: 'completed',
                }));
              }, TAIL_STAGGER * (index + 1))
            );
          });
        }
      };

      return task().then(
        (result) => {
          settle(true);
          return result;
        },
        (err) => {
          settle(false, err?.message || 'Request failed');
          throw err;
        }
      );
    },
    [addTimer, clearTimers, patchEvent, patchExecution]
  );

  return {
    executions,
    selectedId,
    selectExecution,
    startExecution,
    completeExecution,
    failExecution,
    traceApiCall,
  };
}
