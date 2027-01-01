/**
 * Type definitions for AI Support Desk API
 */

export type TicketStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  userId: string;
}

export interface UpdateTicketStatusRequest {
  status: TicketStatus;
}

export interface TicketListResponse {
  tickets: Ticket[];
}

export interface ToolInvocation {
  toolName: string;
  arguments: string;
  resultSummary: string;
}

export interface AgentTurnRequest {
  conversationId: string;
  userId: string;
  message: string;
}

export interface AgentTurnResponse {
  conversationId: string;
  reply: string;
  toolInvocations: ToolInvocation[];
  createdAt: string;
}

export interface ErrorResponse {
  errorCode: string;
  message: string;
  details?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  toolInvocations?: ToolInvocation[];
  timestamp: Date;
}

// ============================================================================
// Live Execution Trace (frontend visualization layer)
// ----------------------------------------------------------------------------
// These types model a single agent turn as a sequence of observable operations
// flowing through the system: React -> C# API -> Python Agent -> MCP -> Postgres.
// They are derived from the real request lifecycle and the real toolInvocations
// returned by an agent turn. No backend tracing mechanism is changed.
// ============================================================================

export type ExecutionComponentId =
  | 'frontend'
  | 'api'
  | 'agent'
  | 'rag'
  | 'mcp'
  | 'postgres';

export type ExecutionEventStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface ExecutionEvent {
  id: string;
  component: ExecutionComponentId;
  /** Short operation / method label, e.g. "POST /api/v1/agent/turns". */
  title: string;
  /** Longer human-readable description of what this step does. */
  detail?: string;
  /** Optional JSON string of arguments (for tool operations). */
  args?: string;
  /** Optional result summary (for tool operations). */
  result?: string;
  status: ExecutionEventStatus;
  /** Whether the entrance animation should be shown (progressive reveal). */
  revealed: boolean;
  /** Epoch ms when this step entered the "running" state. */
  startedAt: number | null;
  /** Measured client-side duration in ms once the step completes (null if unknown). */
  durationMs: number | null;
}

export type ExecutionStatus = 'running' | 'completed' | 'failed';

export interface Execution {
  id: string;
  conversationId: string;
  /** Short title derived from the user's message. */
  title: string;
  status: ExecutionStatus;
  startedAt: number;
  completedAt: number | null;
  /** Error message when the execution fails. */
  error?: string;
  events: ExecutionEvent[];
}
