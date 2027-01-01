/**
 * API client for AI Support Desk backend
 */

import type {
  Ticket,
  CreateTicketRequest,
  UpdateTicketStatusRequest,
  TicketListResponse,
  AgentTurnRequest,
  AgentTurnResponse,
  TicketStatus,
  TicketPriority,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const API_KEY = import.meta.env.VITE_API_KEY || 'dev-api-key-12345';

class ApiError extends Error {
  constructor(
    public status: number,
    public errorCode: string,
    message: string,
    public details?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'X-Api-Key': API_KEY,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      errorCode: 'UNKNOWN_ERROR',
      message: `HTTP ${response.status}: ${response.statusText}`,
    }));

    throw new ApiError(
      response.status,
      errorData.errorCode || 'UNKNOWN_ERROR',
      errorData.message || response.statusText,
      errorData.details
    );
  }

  return response.json();
}

// Ticket API
export const ticketsApi = {
  /**
   * Create a new ticket
   */
  create: async (request: CreateTicketRequest): Promise<Ticket> => {
    return fetchApi<Ticket>('/api/v1/tickets', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  /**
   * Get a ticket by ID
   */
  getById: async (ticketId: string): Promise<Ticket> => {
    return fetchApi<Ticket>(`/api/v1/tickets/${ticketId}`);
  },

  /**
   * List tickets with optional filters
   */
  list: async (filters?: {
    status?: TicketStatus;
    priority?: TicketPriority;
  }): Promise<TicketListResponse> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);

    const queryString = params.toString();
    const endpoint = queryString
      ? `/api/v1/tickets?${queryString}`
      : '/api/v1/tickets';

    return fetchApi<TicketListResponse>(endpoint);
  },

  /**
   * Update ticket status
   */
  updateStatus: async (
    ticketId: string,
    request: UpdateTicketStatusRequest
  ): Promise<Ticket> => {
    return fetchApi<Ticket>(`/api/v1/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(request),
    });
  },
};

// Agent API
export const agentApi = {
  /**
   * Send a message to the agent and get a response
   */
  sendTurn: async (request: AgentTurnRequest): Promise<AgentTurnResponse> => {
    return fetchApi<AgentTurnResponse>('/api/v1/agent/turns', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },
};

export { ApiError };
