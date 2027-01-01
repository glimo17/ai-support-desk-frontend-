/**
 * LiveExecutionTrace - the main observability panel.
 *
 * Left: a navigable list of executions. Right: the animated timeline for the
 * selected execution with a live status chip, an animated total-duration
 * counter, and a component-identity legend.
 */

import { useMemo } from 'react';
import type { Execution, ExecutionComponentId } from '../../types';
import { COMPONENT_META, ComponentBadge } from './componentMeta';
import { DurationCounter } from './DurationCounter';
import { ExecutionList } from './ExecutionList';
import { ExecutionTimeline } from './ExecutionTimeline';
import './executionTrace.css';

interface LiveExecutionTraceProps {
  executions: Execution[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const LEGEND_ORDER: ExecutionComponentId[] = [
  'frontend',
  'api',
  'agent',
  'rag',
  'mcp',
  'postgres',
];

const STATUS_CHIP_LABEL: Record<Execution['status'], string> = {
  running: 'Running',
  completed: 'Completed',
  failed: 'Failed',
};

function EmptyStage() {
  return (
    <div className="xt-empty">
      <div className="xt-empty-inner">
        <div className="xt-empty-ring">
          <span style={{ width: 26, height: 26, display: 'block', color: 'var(--xt-text-faint)' }}>
            <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"
                stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--xt-text-dim)', marginBottom: 6 }}>
          Waiting for the first execution
        </div>
        <div style={{ fontSize: 13, lineHeight: 1.5 }}>
          Head to the <strong>AI Assistant</strong> and send a message. Each
          request is traced live as it flows through React, the C# API, the
          Python agent, the MCP server and PostgreSQL.
        </div>
      </div>
    </div>
  );
}

export function LiveExecutionTrace({
  executions,
  selectedId,
  onSelect,
}: LiveExecutionTraceProps) {
  const selected = useMemo(
    () => executions.find((e) => e.id === selectedId) ?? null,
    [executions, selectedId]
  );

  return (
    <div className="xt-root">
      <ExecutionList
        executions={executions}
        selectedId={selectedId}
        onSelect={onSelect}
      />

      <section className="xt-stage">
        {selected ? (
          <>
            <header className="xt-stage-head">
              <div className="xt-stage-head-left">
                <div className="xt-stage-title">
                  <span className={`xt-chip ${selected.status}`}>
                    <span className="xt-chip-dot" />
                    {STATUS_CHIP_LABEL[selected.status]}
                  </span>
                  <span
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: 420,
                    }}
                    title={selected.title}
                  >
                    {selected.title}
                  </span>
                </div>
                <div className="xt-stage-sub">exec {selected.id}</div>
              </div>

              <div className="xt-stage-head-right">
                <div className="xt-metric">
                  <div className="xt-metric-value">
                    <DurationCounter
                      startedAt={selected.startedAt}
                      durationMs={
                        selected.completedAt != null
                          ? selected.completedAt - selected.startedAt
                          : null
                      }
                      running={selected.status === 'running'}
                    />
                  </div>
                  <div className="xt-metric-label">Duration</div>
                </div>
                <div className="xt-metric">
                  <div className="xt-metric-value">{selected.events.length}</div>
                  <div className="xt-metric-label">Steps</div>
                </div>
              </div>
            </header>

            <ExecutionTimeline
              execution={selected}
              autoFollow={selected.id === selectedId}
            />

            <div className="xt-legend">
              {LEGEND_ORDER.map((c) => (
                <span key={c} className="xt-legend-item">
                  <ComponentBadge component={c} size={20} />
                  {COMPONENT_META[c].name}
                </span>
              ))}
            </div>
          </>
        ) : (
          <EmptyStage />
        )}
      </section>
    </div>
  );
}
