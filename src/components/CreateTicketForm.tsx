/**
 * CreateTicketForm component - form to create new tickets
 */

import { useState } from 'react';
import type { TicketPriority } from '../types';

interface CreateTicketFormProps {
  userId: string;
  onSubmit: (title: string, description: string, priority: TicketPriority) => Promise<void>;
}

export function CreateTicketForm({ userId: _userId, onSubmit }: CreateTicketFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !description.trim()) {
      setError('Title and description are required');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit(title, description, priority);
      setTitle('');
      setDescription('');
      setPriority('Medium');
    } catch (err: any) {
      setError(err.message || 'Failed to create ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '16px',
        marginBottom: '24px',
        backgroundColor: '#ffffff',
      }}
    >
      <h3 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: '600' }}>
        Create New Ticket
      </h3>

      <div style={{ marginBottom: '12px' }}>
        <label
          htmlFor="ticket-title"
          style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}
        >
          Title *
        </label>
        <input
          id="ticket-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontSize: '14px',
            boxSizing: 'border-box',
          }}
          placeholder="Brief summary of the issue"
        />
      </div>

      <div style={{ marginBottom: '12px' }}>
        <label
          htmlFor="ticket-description"
          style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}
        >
          Description *
        </label>
        <textarea
          id="ticket-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={4000}
          required
          rows={4}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontSize: '14px',
            resize: 'vertical',
            boxSizing: 'border-box',
          }}
          placeholder="Detailed description of the issue"
        />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label
          htmlFor="ticket-priority"
          style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}
        >
          Priority
        </label>
        <select
          id="ticket-priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as TicketPriority)}
          style={{
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontSize: '14px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {error && (
        <div
          style={{
            padding: '8px 12px',
            marginBottom: '12px',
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

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          padding: '8px 16px',
          backgroundColor: isSubmitting ? '#9ca3af' : '#3b82f6',
          color: '#ffffff',
          border: 'none',
          borderRadius: '4px',
          fontSize: '14px',
          fontWeight: '500',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
        }}
      >
        {isSubmitting ? 'Creating...' : 'Create Ticket'}
      </button>
    </form>
  );
}
