/**
 * ExecutionEventCard - a single step in the execution timeline.
 *
 * Shows the component identity, method/operation, live status and duration,
 * and expands to reveal full inspection details (component, method, status,
 * duration, args, result, execution id).
 *
 * Memoized so that a ticking duration on the running card, or another card
 * expanding, does not re-render every card in the timeline.
 */

import { memo, useCallback } from 'react';
import type { ExecutionEvent } from '../../types';
import { COMPONENT_META, ComponentBadge } from './componentMeta';
import { DurationCounter } from './DurationCounter';

interface ExecutionEventCardProps {
  event: ExecutionEvent;
  executionId: string;
  isLast: boolean;
  expanded: boolean;
  onToggle: (eventId: string) => void;
}

const STATUS_LABEL: Record<ExecutionEvent['status'], string> = {
  pending: 'Queued',
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
};

function Chevron() {
  return (
    <svg className="xt-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ExecutionEventCardInner({
  event,
  executionId,
  isLast,
  expanded,
  onToggle,
}: ExecutionEventCardProps) {
  const meta = COMPONENT_META[event.component];
  const handleToggle = useCallback(() => onToggle(event.id), [onToggle, event.id]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onToggle(event.id);
      }
    },
    [onToggle, event.id]
  );

  return (
    <div className={`xt-event ${event.status} ${event.revealed ? 'revealed' : ''}`}>
      {/* node marker on the rail */}
      <span className="xt-node">
        <span className="xt-node-inner" />
      </span>

      {/* animated connector to the next node */}
      {!isLast && <span className="xt-connector" />}

      <div className={`xt-card ${expanded ? 'is-expanded' : ''}`}>
        <div
          className="xt-card-head"
          role="button"
          tabIndex={0}
          aria-expanded={expanded}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
        >
          <ComponentBadge component={event.component} size={38} />

          <div className="xt-card-main">
            <div className="xt-card-line1">
              <span className="xt-card-component" style={{ color: meta.color }}>
                {meta.name}
              </span>
              <span className="xt-card-tech">{meta.tech}</span>
            </div>
            <div className="xt-card-method" title={event.title}>
              {event.title}
            </div>
          </div>

          <div className="xt-card-right">
            <span className={`xt-status-pill ${event.status}`}>
              {STATUS_LABEL[event.status]}
            </span>
            <span className="xt-duration">
              <DurationCounter
                startedAt={event.startedAt}
                durationMs={event.durationMs}
                running={event.status === 'running'}
              />
            </span>
            <Chevron />
          </div>
        </div>

        {expanded && (
          <div className="xt-details">
            {event.detail && (
              <div className="xt-detail-row">
                <span className="xt-detail-key">Operation</span>
                <span className="xt-detail-val">{event.detail}</span>
              </div>
            )}
            <div className="xt-detail-row">
              <span className="xt-detail-key">Component</span>
              <span className="xt-detail-val">
                {meta.name} · {meta.tech}
              </span>
            </div>
            <div className="xt-detail-row">
              <span className="xt-detail-key">Method</span>
              <span className="xt-detail-val">{event.title}</span>
            </div>
            <div className="xt-detail-row">
              <span className="xt-detail-key">Status</span>
              <span className="xt-detail-val" style={{ textTransform: 'capitalize' }}>
                {event.status}
              </span>
            </div>
            <div className="xt-detail-row">
              <span className="xt-detail-key">Duration</span>
              <span className="xt-detail-val">
                <DurationCounter
                  startedAt={event.startedAt}
                  durationMs={event.durationMs}
                  running={event.status === 'running'}
                />
              </span>
            </div>
            {event.args && (
              <div className="xt-detail-row">
                <span className="xt-detail-key">Arguments</span>
                <code className="xt-code">{event.args}</code>
              </div>
            )}
            {event.result && (
              <div className="xt-detail-row">
                <span className="xt-detail-key">Result</span>
                <code className="xt-code">{event.result}</code>
              </div>
            )}
            <div className="xt-detail-row">
              <span className="xt-detail-key">Exec ID</span>
              <span className="xt-detail-val" style={{ opacity: 0.8 }}>
                {executionId}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Re-render only when something this card actually shows changes. The running
 * card's internal duration ticking is owned by <DurationCounter/>, so we don't
 * need `event` identity changes to drive it.
 */
export const ExecutionEventCard = memo(
  ExecutionEventCardInner,
  (prev, next) =>
    prev.event === next.event &&
    prev.expanded === next.expanded &&
    prev.isLast === next.isLast &&
    prev.executionId === next.executionId &&
    prev.onToggle === next.onToggle
);
