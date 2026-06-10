# Project Boundaries: Lightweight Task Management

This document defines the out-of-scope features and technical limits of the MVP.

## 1. Out-of-Scope Features (Future Phases)

- **Organization Structure**: No support for multiple workspaces, teams, or separate projects.
- **Task Attributes**: No priorities, custom columns, labels/tags, due dates, or file attachments.
- **Notification Engine**: No email, push, or in-app notifications.
- **Search & Filtering**: No ability to query or filter tasks by assignee, date, or keywords.
- **User Roles & Access**: No administrative roles, team levels, or custom role-based access control (RBAC). All authenticated users have equal privileges.
- **Analytics & Export**: No reporting, charts, statistics, or CSV/PDF activity export.

## 2. Technical Limitations & Boundaries

- **State Syncing**: REST-only APIs. No real-time updates (no WebSockets, SSE, or polling).
- **Offline Capabilities**: Active internet connection is required. No offline database support or local syncing mechanisms.
- **Auth Limits**: JWT-based email/password authentication only. No OAuth (Google, GitHub), MFA, or password reset/recovery flows.
- **UI Simplifications**: Drag-and-drop relies on native web APIs with basic optimistic UI updates.
- **Data Retention**: Activity log details are persistent but not partitionable; database logs are saved in the primary application database.
