/**
 * TicketDetail component - displays full ticket details with status update
 */

import { useState } from 'react';
import type { Ticket, TicketStatus } from '../types';

interface TicketDetailProps {
  ticket: Ticket;
  onStatusUpdate: (ticketId: string, newStatus: TicketStatus) => Promise<void>;
  onClose: () => void;
}

export function TicketDetail({ ticket, onStatusUpdate, onClose }: TicketDetailProps) {
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>(ticket.status);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStatusChange = async () => {
    if (selectedStatus === ticket.status) return;

    try {
      setError(null);
      setIsUpdating(true);
      await onStatusUpdate(ticket.id, selectedStatus);
    } catch (err: any) {
      setError(err.message || 'Failed to update status');
      setSelectedStatus(ticket.status); // Revert on error
    } finally {
      setIsUpdating(false);
    }
  };

  const statuses: TicketStatus[] = ['Open', 'InProgress', 'Resolved', 'Closed'];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          padding: '24px',
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>Ticket Details</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>ID</div>
          <div style={{ fontSize: '14px', fontFamily: 'monospace', color: '#374151' }}>
            {ticket.id}
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Title</div>
          <div style={{ fontSize: '18px', fontWeight: '600' }}>{ticket.title}</div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
            Description
          </div>
          <div style={{ fontSize: '14px', whiteSpace: 'pre-wrap' }}>{ticket.description}</div>
        </div>

        <div style={{ display: 'flex', gap: '24px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Priority</div>
            <div style={{ fontSize: '14px', fontWeight: '500' }}>{ticket.priority}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Status</div>
            <div style={{ fontSize: '14px', fontWeight: '500' }}>{ticket.status}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Created</div>
            <div style={{ fontSize: '14px' }}>
              {new Date(ticket.createdAt).toLocaleString()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>
              Last Updated
            </div>
            <div style={{ fontSize: '14px' }}>
              {new Date(ticket.updatedAt).toLocaleString()}
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '16px',
          }}
        >
          <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: '600' }}>
            Update Status
          </h3>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as TicketStatus)}
              disabled={isUpdating}
              style={{
                padding: '8px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: '#ffffff',
                cursor: isUpdating ? 'not-allowed' : 'pointer',
              }}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button
              onClick={handleStatusChange}
              disabled={isUpdating || selectedStatus === ticket.status}
              style={{
                padding: '8px 16px',
                backgroundColor:
                  isUpdating || selectedStatus === ticket.status ? '#9ca3af' : '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                fontSize: '14px',
                fontWeight: '500',
                cursor:
                  isUpdating || selectedStatus === ticket.status ? 'not-allowed' : 'pointer',
              }}
            >
              {isUpdating ? 'Updating...' : 'Update Status'}
            </button>
          </div>

          {error && (
            <div
              style={{
                marginTop: '12px',
                padding: '8px 12px',
                backgroundColor: '#fee2e2',
                border: '1px solid #fecaca',
                borderRadius: '4px',
                color: '#991b1b',
                fontSize: '14px',
              }}
            >
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
