/**
 * Main App component - integrates ticket dashboard and chat panel
 */

import { useState, useEffect } from 'react';
import { TicketCard } from './components/TicketCard';
import { TicketFilters } from './components/TicketFilters';
import { CreateTicketForm } from './components/CreateTicketForm';
import { TicketDetail } from './components/TicketDetail';
import { ChatPanel } from './components/ChatPanel';
import { ticketsApi, agentApi } from './api/client';
import type {
  Ticket,
  TicketStatus,
  TicketPriority,
  ChatMessage,
} from './types';
import './App.css';

// Demo user ID - in a real app, this would come from authentication
const DEMO_USER_ID = '550e8400-e29b-41d4-a716-446655440001';
const CONVERSATION_ID = crypto.randomUUID();

function App() {
  // Ticket state
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
  const [isLoadingTickets, setIsLoadingTickets] = useState(false);
  const [ticketError, setTicketError] = useState<string | null>(null);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Active tab
  const [activeTab, setActiveTab] = useState<'tickets' | 'chat'>('tickets');

  // Load tickets
  const loadTickets = async () => {
    try {
      setIsLoadingTickets(true);
      setTicketError(null);

      const filters: any = {};
      if (statusFilter) filters.status = statusFilter;
      if (priorityFilter) filters.priority = priorityFilter;

      const response = await ticketsApi.list(filters);
      setTickets(response.tickets);
    } catch (err: any) {
      setTicketError(err.message || 'Failed to load tickets');
    } finally {
      setIsLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [statusFilter, priorityFilter]);

  // Create ticket
  const handleCreateTicket = async (
    title: string,
    description: string,
    priority: TicketPriority
  ) => {
    const newTicket = await ticketsApi.create({
      title,
      description,
      priority,
      userId: DEMO_USER_ID,
    });

    // Add to list if it matches current filters
    const matchesStatus = !statusFilter || newTicket.status === statusFilter;
    const matchesPriority = !priorityFilter || newTicket.priority === priorityFilter;

    if (matchesStatus && matchesPriority) {
      setTickets([newTicket, ...tickets]);
    }
  };

  // Update ticket status
  const handleStatusUpdate = async (ticketId: string, newStatus: TicketStatus) => {
    const updatedTicket = await ticketsApi.updateStatus(ticketId, { status: newStatus });

    // Update in list
    setTickets(
      tickets.map((t) => (t.id === ticketId ? updatedTicket : t))
    );

    // Update selected ticket
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(updatedTicket);
    }
  };

  // Send chat message
  const handleSendMessage = async (message: string) => {
    // Add user message to chat
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    setChatMessages([...chatMessages, userMessage]);

    // Send to agent
    const response = await agentApi.sendTurn({
      conversationId: CONVERSATION_ID,
      userId: DEMO_USER_ID,
      message,
    });

    // Add agent response to chat
    const agentMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'agent',
      content: response.reply,
      toolInvocations: response.toolInvocations,
      timestamp: new Date(response.createdAt),
    };
    setChatMessages([...chatMessages, userMessage, agentMessage]);

    // Refresh tickets if agent created/modified tickets
    if (response.toolInvocations.some((t) => 
      ['create_ticket', 'update_ticket_status'].includes(t.toolName)
    )) {
      await loadTickets();
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>AI Support Desk</h1>
        <p>Enterprise IT Support Management System</p>
      </header>

      <div className="tab-bar">
        <button
          className={activeTab === 'tickets' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('tickets')}
        >
          Tickets Dashboard
        </button>
        <button
          className={activeTab === 'chat' ? 'tab-active' : 'tab'}
          onClick={() => setActiveTab('chat')}
        >
          AI Assistant
        </button>
      </div>

      <main className="main">
        {activeTab === 'tickets' ? (
          <div className="tickets-container">
            <CreateTicketForm userId={DEMO_USER_ID} onSubmit={handleCreateTicket} />

            <TicketFilters
              selectedStatus={statusFilter}
              selectedPriority={priorityFilter}
              onStatusChange={setStatusFilter}
              onPriorityChange={setPriorityFilter}
            />

            {ticketError && (
              <div className="error-banner">
                {ticketError}
              </div>
            )}

            {isLoadingTickets ? (
              <div className="loading">Loading tickets...</div>
            ) : tickets.length === 0 ? (
              <div className="empty-state">
                No tickets found. Create one to get started!
              </div>
            ) : (
              <div className="tickets-grid">
                {tickets.map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    onClick={() => setSelectedTicket(ticket)}
                  />
                ))}
              </div>
            )}

            {selectedTicket && (
              <TicketDetail
                ticket={selectedTicket}
                onStatusUpdate={handleStatusUpdate}
                onClose={() => setSelectedTicket(null)}
              />
            )}
          </div>
        ) : (
          <div className="chat-container">
            <ChatPanel
              conversationId={CONVERSATION_ID}
              userId={DEMO_USER_ID}
              messages={chatMessages}
              onSendMessage={handleSendMessage}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
