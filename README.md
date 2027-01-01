# AI Support Desk Frontend

React TypeScript frontend for the AI Support Desk PoC - provides ticket management dashboard and AI chat interface.

## Overview

This application provides two main interfaces:
- **Tickets Dashboard**: Create, view, filter, and manage support tickets
- **AI Assistant**: Conversational interface to interact with the AI agent for ticket operations

## Architecture

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 8
- **Styling**: Plain CSS (inline styles + CSS modules)
- **State Management**: React hooks (useState, useEffect)
- **API Client**: Fetch API with typed interfaces

## Prerequisites

- Node.js 18 LTS or higher
- npm or yarn package manager
- Running API service (ai-support-desk-api)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/glimo17/ai-support-desk-frontend.git
cd ai-support-desk-frontend
```

2. Install dependencies:
```bash
npm install --legacy-peer-deps
```

> **Note**: `--legacy-peer-deps` flag is needed due to Vite 8 compatibility.

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and configure the following variables:

### API Configuration
- `VITE_API_BASE_URL`: URL to the API service (default: `http://localhost:5000`)
- `VITE_API_KEY`: API authentication key (default: `dev-api-key-12345`)

## Running the Application

### Development Mode

Run with hot module replacement:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

### Docker

Build and run with Docker:
```bash
docker build -t ai-support-desk-frontend .
docker run -p 80:80 ai-support-desk-frontend
```

## Features

### Tickets Dashboard

1. **Create Tickets**
   - Form with title, description, and priority fields
   - Client-side validation
   - Immediate feedback on success/error

2. **List Tickets**
   - Grid layout with ticket cards
   - Display title, description preview, status, priority, creation date
   - Click to view full details

3. **Filter Tickets**
   - Filter by status (Open, InProgress, Resolved, Closed)
   - Filter by priority (Low, Medium, High, Critical)
   - Filters apply immediately

4. **View Ticket Details**
   - Modal with full ticket information
   - All fields visible (ID, title, description, status, priority, timestamps)
   - Update status directly from detail view

5. **Update Ticket Status**
   - Dropdown to select new status
   - Confirmation and error handling
   - Automatic refresh after update

### AI Assistant

1. **Chat Interface**
   - Conversational UI with user and agent messages
   - Message history maintained per session
   - Auto-scroll to latest message

2. **Tool Execution Display**
   - Shows which tools the agent executed
   - Displays tool arguments and results
   - Helps user understand what actions were taken

3. **Natural Language Interaction**
   - Ask agent to create tickets
   - Request ticket information
   - Update ticket statuses via conversation

4. **Real-time Updates**
   - Tickets list refreshes when agent creates/modifies tickets
   - Seamless integration between chat and dashboard

## Project Structure

```
ai-support-desk-frontend/
├── src/
│   ├── api/
│   │   └── client.ts           # API client with typed methods
│   ├── components/
│   │   ├── ChatMessage.tsx     # Chat message display
│   │   ├── ChatPanel.tsx       # Chat interface container
│   │   ├── CreateTicketForm.tsx # New ticket form
│   │   ├── TicketCard.tsx      # Ticket summary card
│   │   ├── TicketDetail.tsx    # Ticket detail modal
│   │   └── TicketFilters.tsx   # Filter controls
│   ├── types.ts                # TypeScript type definitions
│   ├── App.tsx                 # Main application component
│   ├── App.css                 # Application styles
│   ├── main.tsx                # React entry point
│   └── index.css               # Global styles
├── public/                     # Static assets
├── index.html                  # HTML template
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── package.json                # Dependencies and scripts
├── Dockerfile                  # Container build
├── .env.example                # Example environment variables
└── README.md                   # This file
```

## API Integration

The frontend communicates with the backend API through a typed client (`src/api/client.ts`).

### Ticket Operations

```typescript
import { ticketsApi } from './api/client';

// Create ticket
const ticket = await ticketsApi.create({
  title: 'Issue title',
  description: 'Detailed description',
  priority: 'High',
  userId: 'user-uuid'
});

// Get ticket by ID
const ticket = await ticketsApi.getById('ticket-uuid');

// List tickets with filters
const response = await ticketsApi.list({
  status: 'Open',
  priority: 'Critical'
});

// Update ticket status
const updatedTicket = await ticketsApi.updateStatus('ticket-uuid', {
  status: 'InProgress'
});
```

### Agent Operations

```typescript
import { agentApi } from './api/client';

// Send message to agent
const response = await agentApi.sendTurn({
  conversationId: 'conversation-uuid',
  userId: 'user-uuid',
  message: 'Create a ticket for VPN issue'
});
```

## Type Definitions

All API contracts are defined in `src/types.ts`:

- `Ticket`: Full ticket object
- `TicketStatus`: "Open" | "InProgress" | "Resolved" | "Closed"
- `TicketPriority`: "Low" | "Medium" | "High" | "Critical"
- `CreateTicketRequest`: Payload for creating tickets
- `AgentTurnRequest`: Payload for agent messages
- `AgentTurnResponse`: Agent response with tool invocations
- `ToolInvocation`: Details of tool execution

## Error Handling

The API client throws `ApiError` on failures:

```typescript
try {
  await ticketsApi.create(request);
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`API error ${error.status}: ${error.errorCode}`);
    console.error(error.message);
  }
}
```

## Styling

The application uses a combination of:
- **Inline styles**: Component-specific styling for flexibility
- **CSS modules**: `App.css` for layout and structure
- **Global styles**: `index.css` for resets and base styles

Colors follow a consistent design system:
- Primary: `#3b82f6` (blue)
- Success: `#10b981` (green)
- Warning: `#f59e0b` (orange)
- Error: `#ef4444` (red)
- Gray scale: `#f9fafb` to `#111827`

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Known Limitations (MVP Scope)

1. **No Authentication**: Uses hardcoded demo user ID
2. **No Routing**: Single-page with tabs (no URL-based navigation)
3. **No State Persistence**: State lost on page refresh
4. **No Optimistic Updates**: Waits for API confirmation before updating UI
5. **No Pagination**: Loads all tickets (suitable for MVP)
6. **No Real-time Updates**: Manual refresh required for external changes
7. **No Accessibility Audit**: Basic keyboard navigation only

## Troubleshooting

### API Connection Issues

If the frontend cannot connect to the API:
1. Verify API is running: `curl http://localhost:5000/health`
2. Check `VITE_API_BASE_URL` in `.env` matches API address
3. Verify CORS is configured on the API
4. Check browser console for CORS or network errors

### Build Errors

If build fails:
1. Clear node_modules and reinstall: `rm -rf node_modules && npm install --legacy-peer-deps`
2. Ensure Node.js version is 18 or higher: `node --version`
3. Check TypeScript errors: `npm run build`

## Development

### Adding New Components

1. Create component file in `src/components/`
2. Export component as named or default export
3. Import in `App.tsx` or other components

### Adding API Endpoints

1. Add method to appropriate API object in `src/api/client.ts`
2. Add type definitions in `src/types.ts`
3. Use typed method in components

## License

This is a Proof of Concept (PoC) project for demonstration purposes.

## Related Repositories

- [ai-support-desk-architecture](https://github.com/glimo17/ai-support-desk-architecture) - Architecture documentation
- [ai-support-desk-api](https://github.com/glimo17/ai-support-desk-api) - C# REST API
- [ai-support-desk-mcp](https://github.com/glimo17/ai-support-desk-mcp) - C# MCP Server
- [ai-support-desk-agent](https://github.com/glimo17/ai-support-desk-agent) - Python agent service
- [ai-support-desk-infrastructure](https://github.com/glimo17/ai-support-desk-infrastructure) - Docker Compose orchestration
