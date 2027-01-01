/**
 * ExecutionList - sidebar for navigating between executions.
 *
 * Newest first. Each row shows a status bead (running pulse / green / red),
 * the derived title and a short meta line, so failed runs are identifiable at
 * a glance and completed runs can be reviewed.
 */

import { memo } from 'react';
import type { Execution } from '../../types';
import { formatDuration } from './DurationCounter';

interface ExecutionListProps {
  executions: Execution[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

function relativeTime(epoch: number): string {
  const diff = Date.now() - epoch;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  return new Date(epoch).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function ExecutionRow({
  execution,
  active,
  onSelect,
}: {
  execution: Execution;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const dur =
    execution.completedAt != null
      ? formatDuration(execution.completedAt - execution.startedAt)
      : 'live';
  const opCount = execution.events.filter(
    (e) => e.component === 'mcp' || e.component === 'postgres'
  ).length;

  return (
    <li>
      <button
        type="button"
        className={`xt-exec-item ${active ? 'is-active' : ''}`}
        onClick={() => onSelect(execution.id)}
      >
        <span className={`xt-bead ${execution.status}`} />
        <span className="xt-exec-item-body">
          <span className="xt-exec-item-title">{execution.title}</span>
          <span className="xt-exec-item-meta">
            <span>{relativeTime(execution.startedAt)}</span>
            <span>·</span>
            <span>{dur}</span>
            {opCount > 0 && (
              <>
                <span>·</span>
                <span>{opCount} ops</span>
              </>
            )}
          </span>
        </span>
      </button>
    </li>
  );
}

export const ExecutionList = memo(function ExecutionList({
  executions,
  selectedId,
  onSelect,
}: ExecutionListProps) {
  const runningCount = executions.filter((e) => e.status === 'running').length;

  return (
    <aside className="xt-sidebar">
      <div className="xt-sidebar-head">
        <div className="xt-sidebar-title">
          <span className="xt-live-dot" />
          Executions
        </div>
        <div className="xt-sidebar-count">
          {executions.length} total
          {runningCount > 0 ? ` · ${runningCount} live` : ''}
        </div>
      </div>

      {executions.length === 0 ? (
        <div style={{ padding: '18px', fontSize: '13px', color: 'var(--xt-text-faint)' }}>
          No executions yet. Send a message in the AI Assistant to watch the
          request flow through the stack.
        </div>
      ) : (
        <ul className="xt-exec-list">
          {executions.map((execution) => (
            <ExecutionRow
              key={execution.id}
              execution={execution}
              active={execution.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </aside>
  );
});
