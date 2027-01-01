/**
 * DurationCounter - a lightweight animated duration readout.
 *
 * While `running` is true (and no final value is given) it ticks a live
 * millisecond/second counter using requestAnimationFrame. Once a final
 * `durationMs` is provided it freezes on that value.
 *
 * Only running events mount an active rAF loop, and typically only one event
 * runs at a time, so this stays cheap regardless of how many events exist.
 */

import { memo, useEffect, useRef, useState } from 'react';

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)}s`;
  const m = Math.floor(ms / 60_000);
  const s = Math.round((ms % 60_000) / 1000);
  return `${m}m ${s}s`;
}

interface DurationCounterProps {
  /** Epoch ms when the step began; null means not started. */
  startedAt: number | null;
  /** Final measured duration; when set, the live counter stops. */
  durationMs: number | null;
  /** Whether the step is actively running (drives the rAF loop). */
  running: boolean;
}

export const DurationCounter = memo(function DurationCounter({
  startedAt,
  durationMs,
  running,
}: DurationCounterProps) {
  const [elapsed, setElapsed] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    // If we already have a final value, or we're not running, don't animate.
    if (durationMs != null || !running || startedAt == null) {
      return;
    }

    const tick = () => {
      setElapsed(Date.now() - startedAt);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current);
    };
  }, [startedAt, durationMs, running]);

  if (durationMs != null) {
    return <span>{formatDuration(durationMs)}</span>;
  }
  if (running && startedAt != null) {
    return <span>{formatDuration(elapsed)}</span>;
  }
  return <span>—</span>;
});
