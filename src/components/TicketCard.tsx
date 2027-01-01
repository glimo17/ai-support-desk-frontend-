/**
 * TicketCard component - displays a single ticket summary
 */

import type { Ticket } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick: () => void;
}

export function TicketCard({ ticket, onClick }: TicketCardProps) {
  const statusColor: Record<string, string> = {
    Open: '#3b82f6',
    InProgress: '#f59e0b',
    Resolved: '#10b981',
    Closed: '#6b7280',
  };

  const priorityColor: Record<string, string> = {
    Low: '#6b7280',
    Medium: '#3b82f6',
    High: '#f59e0b',
    Critical: '#ef4444',
  };

  return (
    <div
      className="ticket-card"
      onClick={onClick}
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '16px',
        cursor: 'pointer',
        transition: 'box-shadow 0.2s',
        backgroundColor: '#ffffff',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>{ticket.title}</h3>
        <span
          style={{
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: '500',
            backgroundColor: priorityColor[ticket.priority] + '20',
            color: priorityColor[ticket.priority],
          }}
        >
          {ticket.priority}
        </span>
      </div>
      <p
        style={{
          margin: '8px 0',
          fontSize: '14px',
          color: '#6b7280',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {ticket.description}
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: '500',
            backgroundColor: statusColor[ticket.status] + '20',
            color: statusColor[ticket.status],
          }}
        >
          {ticket.status}
        </span>
        <span style={{ fontSize: '12px', color: '#9ca3af' }}>
          {new Date(ticket.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
