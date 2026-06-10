## 📌 Table of Contents

- [Module 1: Authentication & Session Management](#module-1-authentication--session-management)
  - [FR-001: User Signup & Registration](#fr-001-user-signup--registration)
  - [FR-002: User Login Authentication](#fr-002-user-login-authentication)
  - [FR-003: Session Management & Token Verification](#fr-003-session-management--token-verification)
- [Module 2: Kanban Board Management](#module-2-kanban-board-management)
  - [FR-004: Kanban Board - View Columns](#fr-004-kanban-board---view-columns)
  - [FR-005: Kanban Board - Drag-and-Drop Task Movement](#fr-005-kanban-board---drag-and-drop-task-movement)
- [Module 3: Task Management](#module-3-task-management)
  - [FR-006: Task - Create Task](#fr-006-task---create-task)
  - [FR-007: Task - Edit Task](#fr-007-task---edit-task)
  - [FR-008: Task - Delete Task](#fr-008-task---delete-task)
  - [FR-009: Task - Assign Task](#fr-009-task---assign-task)
- [Module 4: Collaboration & Comments](#module-4-collaboration--comments)
  - [FR-010: Comments - Add Comment](#fr-010-comments---add-comment)
  - [FR-011: Comments - View Discussion History](#fr-011-comments---view-discussion-history)
- [Module 5: Activity Tracking](#module-5-activity-tracking)
  - [FR-012: Activity Tracking - Automatic Event Logging](#fr-012-activity-tracking---automatic-event-logging)
  - [FR-013: Activity Tracking - View Task Activity History](#fr-013-activity-tracking---view-task-activity-history)
- [Module 6: System Data Integrity](#module-6-system-data-integrity)
  - [FR-014: Data Integrity and Validation Rules](#fr-014-data-integrity-and-validation-rules)
  - [FR-015: Security & Route Authorization](#fr-015-security--route-authorization)

---

## Module 1: Authentication & Session Management

### FR-001: User Signup & Registration

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Register user with valid inputs | Validate user can successfully sign up using a name, unique email, and password |
| 2 | Mandatory fields validation | Validate registration fails if name, email, or password is empty |
| 3 | Duplicate email registration prevention | Validate registration fails when email already exists in the system |
| 4 | Password hashing validation | Validate that passwords are stored securely as hashes and not as plain text |
| 5 | Token generation on successful registration | Validate that a JWT token is generated and returned to the client upon successful signup |

### FR-002: User Login Authentication

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Login with valid credentials | Validate user can successfully login using registered email and password |
| 2 | Mandatory email validation | Validate login fails when email is empty |
| 3 | Mandatory password validation | Validate login fails when password is empty |
| 4 | Invalid email validation | Validate login fails when email does not exist |
| 5 | Invalid password validation | Validate login fails when password is incorrect |
| 6 | JWT token generation | Validate JWT token is generated after successful authentication |
| 7 | JWT token response validation | Validate generated JWT token is returned in login response |

### FR-003: Session Management & Token Verification

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | JWT session persistence validation | Validate client maintains active session while JWT token is present and valid |
| 2 | JWT expiration enforcement | Validate session expires and prompts user when the JWT token's duration has passed |
| 3 | User logout session invalidation | Validate that user can log out, discarding the client-side JWT token |
| 4 | Unauthorized redirection | Validate that a user is redirected to the login screen when trying to access the board without an active session |

---

## Module 2: Kanban Board Management

### FR-004: Kanban Board - View Columns

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Render board default columns | Validate the Kanban board displays three columns: Backlog, In Progress, and Done |
| 2 | Fetch and display user tasks | Validate the application successfully retrieves and populates the board with the user's tasks |
| 3 | Display task card details | Validate task cards render the correct title, description snippet, and assignee name |
| 4 | Responsive column view | Validate that board columns resize and reflow correctly based on screen resolution |

### FR-005: Kanban Board - Drag-and-Drop Task Movement

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Move task between columns | Validate a task card can be dragged from one column and dropped into another |
| 2 | Immediate status update | Validate dropping a task card updates its status immediately on the UI |
| 3 | Status change API persistence | Validate status updates resulting from drag-and-drop are sent and saved to the backend API |
| 4 | Optimistic update rollback on failure | Validate the task card reverts to its original column if the API persistence call fails |

---

## Module 3: Task Management

### FR-006: Task - Create Task

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Create task with valid inputs | Validate a user can create a task with a title and description |
| 2 | Mandatory title validation | Validate task creation fails if the title is empty or null |
| 3 | Default status assignment | Validate newly created tasks are initialized with the status `BACKLOG` |
| 4 | Creator user association | Validate the task is associated with the user ID of the authenticated creator |
| 5 | Secure task creation | Validate task creation endpoint rejects requests without a valid JWT token |

### FR-007: Task - Edit Task

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Update task title and description | Validate a user can update the title and description of a task |
| 2 | Edit task status | Validate user can change task status using inline controls or details dialog |
| 3 | Mandatory title validation on edit | Validate editing fails if the title is cleared |
| 4 | Update non-existent task validation | Validate update request fails with a 404 code if task does not exist |

### FR-008: Task - Delete Task

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Delete existing task | Validate user can delete a task, removing it completely from the database |
| 2 | UI list synchronization | Validate task card is instantly removed from the column visual display after deletion |
| 3 | Delete non-existent task validation | Validate delete request returns 404 when the task is not found |
| 4 | Secure task deletion | Validate deletion endpoint rejects requests without a valid JWT token |

### FR-009: Task - Assign Task

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Assign task to another user | Validate task can be assigned to another user by selecting them from the user directory |
| 2 | Clear assignee selection | Validate task can be unassigned, setting assignee to null/unassigned |
| 3 | Assignee detail updates | Validate assignee changes are immediately saved and reflected on the card details |
| 4 | Assign to invalid user validation | Validate assignment fails if target assignee user ID does not exist |

---

## Module 4: Collaboration & Comments

### FR-010: Comments - Add Comment

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Add comment with valid text | Validate user can add a text comment to a specific task |
| 2 | Empty comment body validation | Validate comment creation fails if text content is empty |
| 3 | Author details mapping | Validate comment records the ID and name of the authenticated user who wrote it |
| 4 | Comment timestamp assignment | Validate comments are created with a database-generated timestamp |

### FR-011: Comments - View Discussion History

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Retrieve task comment thread | Validate task detail panel displays all historical comments for the selected task |
| 2 | Chronological list order | Validate comments are listed in order of creation time |
| 3 | Non-existent task comments | Validate retrieving comments for an invalid task ID returns a 404 error |

---

## Module 5: Activity Tracking

### FR-012: Activity Tracking - Automatic Event Logging

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Log task creation | Validate a `CREATE` action activity log is generated when a task is created |
| 2 | Log task updates | Validate an `UPDATE` action activity log is generated when a task title/description is changed |
| 3 | Log status transitions | Validate a `STATUS_CHANGE` action activity log is generated on column changes |
| 4 | Log assignment updates | Validate an `ASSIGN` action activity log is generated when a task's assignee changes |
| 5 | Log comment submissions | Validate a `COMMENT` action activity log is generated when a comment is added |

### FR-013: Activity Tracking - View Task Activity History

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Fetch task activity log history | Validate user can fetch all activity logs associated with a single task |
| 2 | Activity entry metadata validation | Validate each logged activity includes action type, timestamp, actor ID, and task ID |
| 3 | User name resolution in log | Validate the activity log UI renders the readable name of the actor instead of just their ID |

---

## Module 6: System Data Integrity

### FR-014: Data Integrity and Validation Rules

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Cascading deletes validation | Validate deleting a task automatically purges all related comments and activity log records |
| 2 | Database transaction boundary validation | Validate updating a task and writing its activity log succeed or fail together as a transaction |
| 3 | Foreign key references constraints | Validate database rejects orphaned records mapping to invalid user or task IDs |
| 4 | Email uniqueness database constraint | Validate database level constraint blocks registration of duplicate emails |

### FR-015: Security & Route Authorization

| Sr. No. | KPI | Validation Function |
| :---: | :--- | :--- |
| 1 | Authenticated API access restriction | Validate server returns 401 Unauthorized for requests on tasks, comments, and activities without a JWT |
| 2 | Session hijacking validation | Validate server rejects JWT tokens signed with a key other than the server's private key |
| 3 | Safe input validation | Validate server rejects payload inputs containing script injection tags or excessively large payloads |
