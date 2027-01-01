/**
 * ExecutionTimeline - renders the ordered list of execution events with the
 * animated rail + connectors, and auto-reveals the newest event while
 * preserving the user's manual scrolling.
 *
 * Auto-scroll rule: we only auto-scroll to the bottom when the user is already
 * near the bottom (a "stick to bottom" behaviour). If the user scrolls up to
 * inspect an earlier step, we leave their scroll position alone.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Execution } from '../../types';
import { ExecutionEventCard } from './ExecutionEventCard';

interface ExecutionTimelineProps {
  execution: Execution;
  /** Whether this execution is the live/selected one (enables auto-stick). */
  autoFollow: boolean;
}

/** Distance (px) from the bottom within which we consider the user "at bottom". */
const STICK_THRESHOLD = 80;

export function ExecutionTimeline({ execution, autoFollow }: ExecutionTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Only revealed events are rendered, so pending steps don't leave gaps and
  // each card animates in on mount as it becomes revealed.
  const visibleEvents = execution.events.filter((e) => e.revealed);
  const revealedCount = visibleEvents.length;

  const handleToggle = useCallback((eventId: string) => {
    setExpandedId((cur) => (cur === eventId ? null : eventId));
  }, []);

  // Track whether the user is pinned to the bottom.
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom <= STICK_THRESHOLD;
  }, []);

  // Reset expansion + scroll pinning when switching executions.
  useEffect(() => {
    setExpandedId(null);
    stickToBottomRef.current = true;
  }, [execution.id]);

  // Auto-scroll to newest event only if following and pinned to bottom.
  useEffect(() => {
    if (!autoFollow) return;
    const el = scrollRef.current;
    if (!el || !stickToBottomRef.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [autoFollow, revealedCount, execution.status]);

  const isRunning = execution.status === 'running';
  const isCompleted = execution.status === 'completed';
  const isFailed = execution.status === 'failed';

  return (
    <div className="xt-timeline-scroll" ref={scrollRef} onScroll={handleScroll}>
      {isRunning && (
        <div className="xt-runbar">
          <span className="xt-runbar-scan" />
          <span className="xt-spinner" />
          <span>Execution in progress — tracing operations across the stack…</span>
        </div>
      )}

      {isCompleted && (
        <div className="xt-complete-banner">
          <span className="xt-check">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>Execution completed successfully</span>
        </div>
      )}

      {isFailed && (
        <div className="xt-complete-banner xt-fail-banner">
          <span className="xt-check">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>{execution.error || 'Execution failed'}</span>
        </div>
      )}

      <div className="xt-timeline">
        {visibleEvents.map((event, index) => (
          <ExecutionEventCard
            key={event.id}
            event={event}
            executionId={execution.id}
            isLast={index === visibleEvents.length - 1}
            expanded={expandedId === event.id}
            onToggle={handleToggle}
          />
        ))}
      </div>
    </div>
  );
}
