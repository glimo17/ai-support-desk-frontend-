/**
 * TicketFilters component - status and priority filter controls
 */

import type { TicketStatus, TicketPriority } from '../types';

interface TicketFiltersProps {
  selectedStatus: TicketStatus | '';
  selectedPriority: TicketPriority | '';
  onStatusChange: (status: TicketStatus | '') => void;
  onPriorityChange: (priority: TicketPriority | '') => void;
}

export function TicketFilters({
  selectedStatus,
  selectedPriority,
  onStatusChange,
  onPriorityChange,
}: TicketFiltersProps) {
  const statuses: Array<TicketStatus | ''> = ['', 'Open', 'InProgress', 'Resolved', 'Closed'];
  const priorities: Array<TicketPriority | ''> = ['', 'Low', 'Medium', 'High', 'Critical'];

  return (
    <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
      <div>
        <label
          htmlFor="status-filter"
          style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}
        >
          Status
        </label>
        <select
          id="status-filter"
          value={selectedStatus}
          onChange={(e) => onStatusChange(e.target.value as TicketStatus | '')}
          style={{
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontSize: '14px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Statuses</option>
          {statuses.slice(1).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="priority-filter"
          style={{ display: 'block', marginBottom: '4px', fontSize: '14px', fontWeight: '500' }}
        >
          Priority
        </label>
        <select
          id="priority-filter"
          value={selectedPriority}
          onChange={(e) => onPriorityChange(e.target.value as TicketPriority | '')}
          style={{
            padding: '8px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            fontSize: '14px',
            backgroundColor: '#ffffff',
            cursor: 'pointer',
          }}
        >
          <option value="">All Priorities</option>
          {priorities.slice(1).map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
