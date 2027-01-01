/**
 * Component identity metadata + icon badges for the Live Execution Trace.
 *
 * Each architectural component (React frontend, C# API, Python agent, MCP
 * server, PostgreSQL) gets a consistent colour + label + glyph so the flow is
 * understandable even to someone who does not know the internal architecture.
 *
 * Icons are tiny inline SVGs (no icon library) so they stay crisp and cheap.
 */

import { memo } from 'react';
import type { ExecutionComponentId } from '../../types';

export interface ComponentMeta {
  /** Short uppercase name shown on the card. */
  name: string;
  /** Technology tag shown as a small pill. */
  tech: string;
  /** Brand-ish accent colour (tuned for a dark background). */
  color: string;
}

export const COMPONENT_META: Record<ExecutionComponentId, ComponentMeta> = {
  frontend: { name: 'Frontend', tech: 'React', color: '#61dafb' },
  api: { name: 'API', tech: 'C# / .NET', color: '#c084fc' },
  agent: { name: 'AI Agent', tech: 'Python', color: '#fde047' },
  rag: { name: 'RAG Vectorial', tech: 'FastAPI · pgvector', color: '#2dd4bf' },
  mcp: { name: 'MCP Server', tech: 'Model Context Protocol', color: '#fb923c' },
  postgres: { name: 'PostgreSQL', tech: 'Database', color: '#60a5fa' },
};

function Glyph({ component }: { component: ExecutionComponentId }) {
  switch (component) {
    case 'frontend':
      // React-style atom: nucleus + an orbital ellipse
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4"
            transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4"
            transform="rotate(120 12 12)" />
        </svg>
      );
    case 'api':
      // Code braces to denote the API / service layer
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <path d="M8.5 4C6 4 6 7 6 9c0 2-1 3-2.5 3C5 12 6 13 6 15c0 2 0 5 2.5 5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 4C18 4 18 7 18 9c0 2 1 3 2.5 3C19 12 18 13 18 15c0 2 0 5-2.5 5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'agent':
      // Friendly robot head for the AI agent
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <rect x="4.5" y="7.5" width="15" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="9" cy="13" r="1.4" fill="currentColor" />
          <circle cx="15" cy="13" r="1.4" fill="currentColor" />
          <path d="M12 7.5V4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="3.5" r="1.3" fill="currentColor" />
          <path d="M2.8 11.5v3M21.2 11.5v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'rag':
      // Vector search: magnifier plus nearest-neighbour points
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <circle cx="10" cy="10" r="5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M14 14l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8" cy="9" r="1" fill="currentColor" />
          <circle cx="12" cy="8" r="1" fill="currentColor" />
          <circle cx="11" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'mcp':
      // Hub / connector node for the MCP server
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="4" r="1.8" fill="currentColor" />
          <circle cx="4.8" cy="17" r="1.8" fill="currentColor" />
          <circle cx="19.2" cy="17" r="1.8" fill="currentColor" />
          <path d="M12 9V6M10 14l-4 2M14 14l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'postgres':
      // Database cylinder
      return (
        <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
          <ellipse cx="12" cy="6" rx="7" ry="2.8" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

interface ComponentBadgeProps {
  component: ExecutionComponentId;
  /** Pixel size of the square badge. */
  size?: number;
}

/**
 * A rounded-square badge tinted with the component colour, containing its glyph.
 * Memoized: it only depends on `component` + `size`, so it never re-renders
 * while durations tick or cards expand.
 */
export const ComponentBadge = memo(function ComponentBadge({
  component,
  size = 36,
}: ComponentBadgeProps) {
  const meta = COMPONENT_META[component];
  const inner = Math.round(size * 0.55);
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: `0 0 ${size}px`,
        borderRadius: Math.round(size * 0.28),
        display: 'grid',
        placeItems: 'center',
        color: meta.color,
        background: `${meta.color}1f`,
        border: `1px solid ${meta.color}59`,
        boxShadow: `inset 0 0 12px ${meta.color}1a`,
      }}
    >
      <span style={{ width: inner, height: inner, display: 'block' }}>
        <Glyph component={component} />
      </span>
    </span>
  );
});
