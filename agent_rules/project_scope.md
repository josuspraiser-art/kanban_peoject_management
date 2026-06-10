# Project Scope: Lightweight Task Management

This document defines the in-scope deliverables for the Lightweight Task Management MVP.

## 1. Core Modules

### Authentication & Session Management
- Secure user signup, login, and logout.
- JWT-based authentication for state management and session verification.

### Kanban Board
- Interactive 3-column workflow layout (Backlog, In Progress, Done).
- Drag-and-drop movement of task cards across columns.
- Optimistic UI updates with rollback logic upon backend error.

### Task Management
- Create, view, update, and delete tasks.
- Assign tasks to registered users.
- Attributes: Title, description, status, assignee, creator, timestamps.

### Collaboration (Comments)
- View chronological comment threads on specific tasks.
- Authenticated users can add text-based comments to tasks.

### Activity Tracking
- Automated event logs for creation, updates, status changes, assignments, and comments.
- Activity feed displayed within individual task details.

## 2. Technical Stack
- **Frontend**: React.js with pure vanilla CSS (custom HSL variables, grid/flexbox) and context API state management.
- **Backend**: Node.js & Express RESTful APIs with JWT validation middleware.
- **Data Integrity**: Database-level cascade deletes (deleting a task deletes comments and logs) and transactional activity writing.
