/**
 * ChatMessage component - displays a single chat message
 */

import type { ChatMessage as ChatMessageType } from '../types';

interface ChatMessageProps {
  message: ChatMessageType;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '16px',
      }}
    >
      <div
        style={{
          maxWidth: '70%',
          padding: '12px 16px',
          borderRadius: '8px',
          backgroundColor: isUser ? '#3b82f6' : '#f3f4f6',
          color: isUser ? '#ffffff' : '#111827',
        }}
      >
        <div style={{ fontSize: '14px', whiteSpace: 'pre-wrap' }}>{message.content}</div>

        {message.toolInvocations && message.toolInvocations.length > 0 && (
          <div
            style={{
              marginTop: '12px',
              paddingTop: '12px',
              borderTop: '1px solid' + (isUser ? '#60a5fa' : '#e5e7eb'),
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px', opacity: 0.8 }}>
              Tool Executions:
            </div>
            {message.toolInvocations.map((tool, index) => (
              <div
                key={index}
                style={{
                  fontSize: '12px',
                  marginBottom: '8px',
                  padding: '8px',
                  backgroundColor: isUser ? '#60a5fa' : '#ffffff',
                  borderRadius: '4px',
                }}
              >
                <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                  {tool.toolName}
                </div>
                <div style={{ opacity: 0.8, marginBottom: '4px' }}>
                  <strong>Args:</strong> {tool.arguments}
                </div>
                <div style={{ opacity: 0.8 }}>
                  <strong>Result:</strong> {tool.resultSummary}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          fontSize: '11px',
          color: '#9ca3af',
          marginTop: '4px',
        }}
      >
        {message.timestamp.toLocaleTimeString()}
      </div>
    </div>
  );
}
