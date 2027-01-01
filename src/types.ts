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
