# Product Requirements Document (PRD)

# Lightweight Task Management Application

## 1. Problem Statement

Small teams need a simple task management solution to organize and track work without the complexity of enterprise project management tools. Existing platforms often introduce unnecessary workflows, configuration overhead, and features that are not required for basic team collaboration.

The objective is to build a lightweight web-based task management application that enables users to create, assign, track, and collaborate on tasks through a Jira-style Kanban board.

---

# 2. Solution Overview

The application will provide a minimal yet functional task management experience focused on task tracking and team collaboration.

## Core Features

### User Authentication

* User signup
* User login
* User logout
* JWT-based authentication and session management

### Kanban Board

Default workflow columns:

* Backlog
* In Progress
* Done

### Task Management

Users can:

* Create tasks
* Edit tasks
* Delete tasks
* Assign tasks to users
* Update task status
* Add task title and description

### Collaboration

Users can:

* Add comments to tasks
* View task discussion history

### Activity Tracking

The system will automatically track:

* Task creation
* Task updates
* Assignment changes
* Status changes
* Comment additions

### Drag-and-Drop Support

Users can:

* Move task cards across Kanban columns
* Persist status updates immediately after movement

## User Roles

### Authenticated User

* Access board
* Create and manage tasks
* Comment on tasks
* View activity history

No administrator role is included in the MVP.

---

# Data Model

## User

```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "passwordHash": "string",
  "createdAt": "timestamp"
}
```

## Task

```json
{
  "id": "uuid",
  "title": "string",
  "description": "string",
  "status": "BACKLOG | IN_PROGRESS | DONE",
  "assigneeId": "uuid",
  "createdBy": "uuid",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

## Comment

```json
{
  "id": "uuid",
  "taskId": "uuid",
  "authorId": "uuid",
  "content": "string",
  "createdAt": "timestamp"
}
```

## Activity Log

```json
{
  "id": "uuid",
  "taskId": "uuid",
  "actorId": "uuid",
  "action": "CREATE | UPDATE | ASSIGN | STATUS_CHANGE | COMMENT",
  "metadata": {},
  "createdAt": "timestamp"
}
```

---

# 3. User Flow

## User Registration Flow

```text
Landing Page
    ↓
Signup
    ↓
Account Created
    ↓
Redirect to Board
```

## User Login Flow

```text
Login
    ↓
Authentication Success
    ↓
Board Dashboard
```

## Task Creation Flow

```text
Board
    ↓
Create Task
    ↓
Enter Title & Description
    ↓
Submit
    ↓
Task Added to Backlog
    ↓
Activity Logged
```

## Task Assignment Flow

```text
Open Task
    ↓
Select Assignee
    ↓
Save
    ↓
Task Updated
    ↓
Activity Logged
```

## Task Movement Flow

```text
Drag Task Card
    ↓
Drop into New Column
    ↓
Status Updated
    ↓
Board Refreshes
    ↓
Activity Logged
```

## Comment Flow

```text
Open Task
    ↓
Add Comment
    ↓
Submit
    ↓
Comment Stored
    ↓
Activity Logged
```

---

# 4. API Design

## Authentication APIs

### Signup

**Endpoint**

```http
POST /api/auth/signup
```

**Request**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**

```json
{
  "token": "jwt-token",
  "user": {}
}
```

### Login

**Endpoint**

```http
POST /api/auth/login
```

**Request**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**

```json
{
  "token": "jwt-token",
  "user": {}
}
```

---

## Task APIs

### Create Task

```http
POST /api/tasks
```

**Request**

```json
{
  "title": "Implement login",
  "description": "Add JWT authentication"
}
```

### Get Tasks

```http
GET /api/tasks
```

**Response**

```json
[
  {
    "id": "uuid",
    "title": "Implement login",
    "status": "BACKLOG"
  }
]
```

### Get Task Details

```http
GET /api/tasks/:taskId
```

### Update Task

```http
PATCH /api/tasks/:taskId
```

**Request**

```json
{
  "title": "Updated title",
  "assigneeId": "uuid",
  "status": "IN_PROGRESS"
}
```

### Delete Task

```http
DELETE /api/tasks/:taskId
```

---

## Comment APIs

### Add Comment

```http
POST /api/tasks/:taskId/comments
```

**Request**

```json
{
  "content": "Working on this task."
}
```

### Get Comments

```http
GET /api/tasks/:taskId/comments
```

---

## Activity APIs

### Get Task Activity

```http
GET /api/tasks/:taskId/activity
```

**Response**

```json
[
  {
    "action": "STATUS_CHANGE",
    "actorId": "uuid",
    "createdAt": "timestamp"
  }
]
```

---

## User APIs

### Get Users

```http
GET /api/users
```

**Response**

```json
[
  {
    "id": "uuid",
    "name": "John Doe"
  }
]
```

---

# 5. Edge Cases

## Authentication

* Duplicate email registration attempts
* Invalid login credentials
* Expired JWT token
* Unauthorized API access

## Task Management

* Empty task title submission
* Assignment to a non-existent user
* Editing a deleted task
* Updating a non-existent task
* Simultaneous edits by multiple users

## Drag-and-Drop

* Failed API request after task movement
* Network interruption during drag operation
* Browser refresh during status update

## Comments

* Empty comments
* Comment submission failures
* Comments associated with deleted tasks

## Activity Tracking

* Duplicate activity records caused by retries
* Missing activity entries due to transaction failures

---

# 6. Limitations

## MVP Scope Limitations

The following capabilities are intentionally excluded:

* Multiple workspaces
* Projects
* Teams
* Custom Kanban columns
* Task priorities
* Labels or tags
* Due dates
* File attachments
* Notifications
* Search
* Filtering
* Role-based access control
* Reporting and analytics
* Activity export
* Real-time collaboration

## Technical Limitations

* JWT-based authentication only
* REST APIs only
* No WebSocket support
* Activity logs stored in application database
* Basic optimistic UI updates for drag-and-drop
* No offline support

---

# Summary

This MVP delivers a lightweight task management platform centered around authentication, task tracking, collaboration, and a Kanban workflow. The scope intentionally excludes advanced project management capabilities to reduce implementation complexity and accelerate delivery while still providing meaningful value for small teams.
