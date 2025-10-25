# Sprint 2 Backlog - Team [WKD Inc]

**Sprint Duration:** October 21 - November 4th, 2024
**Sprint Goal:** [Connect database to backend and implement core backend APIs with authentication system
]

---

## Team Capacity

| Team Member | Available Hours | Assigned Hours | Remaining |
| ----------- | --------------- | -------------- | --------- |
| Logan       | 20h             | 16h            | 4h        |
| Finian      | 20h             | 18h            | 2h        |
| Devon       | 20h             | 15h            | 5h        |
| Hatun       | 20h             | 14h            | 6h        |
| Anas        | 20h             | 17h            | 3h        |
| Jack        | 20h             | 13h            | 7h        |
| **Total**   | **120h**        | **93h**        | **27h**   |

---

## User Stories & Tasks

### User Story 1: As a user, I want the app to be extremely simple so that everyone, even non-tech users, will use it

**Priority:** Critical
**Story Points:** 8
**Status:** Not Started

**Acceptance Criteria:**

- [ ] MongoDB connected and serving real data
- [ ] Google OAuth authentication working with simple login flow
- [ ] Protected API routes require authentication
- [ ] Clean, consistent API responses with clear error messages

**Tasks:**

1. - [ ] **Database Connection Setup** (Logan, 3h) - **RELATIONSHIP**: Currently `app.js` has no database connection. We need to connect the existing Mongoose schemas (`user.js`, `tasks.js`, `household.js`) to a live MongoDB database so API routes can return real data instead of placeholders.
2. - [ ] **Passport OAuth Configuration** (Devon, 4h) - **RELATIONSHIP**: `package.json` shows Passport and Google OAuth packages installed but not configured. We need to implement the authentication strategy so users can log in with Google instead of the current placeholder login system.
3. - [ ] **Session Management** (Devon, 2h) - **RELATIONSHIP**: `express-session` is installed but not used. We need to configure sessions to maintain user login state across page refreshes and API calls.
4. - [ ] **User Model Integration** (Hatun, 2h) - **RELATIONSHIP**: The `user.js` schema exists but isn't connected to authentication. We need to link Passport authentication to save/retrieve users from the database.

---

### User Story 2: As a user, I want drag and drop so that the app never feels like extra work and should be easy

**Priority:** Critical
**Story Points:** 7
**Status:** Not Started

**Acceptance Criteria:**

- [ ] API endpoints for updating task status via drag and drop
- [ ] Task status transitions work correctly
- [ ] Input validation on all task endpoints
- [ ] Error handling for API failures
- [ ] Task filtering by household and user

**Tasks:**

1. - [ ] **Task CRUD Implementation** (Hatun, 4h) - **RELATIONSHIP**: `routes/tasks.js` currently returns placeholder JSON. We need to replace these with real database operations using the `tasks.js` schema that already defines status enums (0-4) and task structure.
2. - [ ] **Input Validation** (Hatun, 2h) - **RELATIONSHIP**: `express-validator` is installed but not used. We need to add validation to task creation/updates to match the schema constraints (title max 48 chars, status 0-4, etc.).
3. - [ ] **Error Handling & Responses** (Hatun, 2h) - **RELATIONSHIP**: Current API routes don't handle errors properly. We need consistent error responses for invalid data, missing tasks, or database errors.
4. - [ ] **Task Status Update Endpoint** (Hatun, 3h) - **RELATIONSHIP**: The task schema has status field (0=Backlog, 1=To Do, 2=In Progress, 3=In Review, 4=Completed) but no dedicated endpoint for status changes. This enables drag-and-drop functionality.

---

### User Story 3: As a user, I want to see washer or bathroom availability so that I can avoid having to wait for others

**Priority:** High
**Story Points:** 6
**Status:** Started

**Acceptance Criteria:**

- [ ] API endpoints to check appliance availability status
- [ ] Lock appliance to specific task functionality
- [ ] Automatically unlock on task completion
- [ ] Track appliance usage history
- [ ] Handle concurrent access conflicts

**Tasks:**

1. - [ ] **Appliance Status Endpoints** (Logan, 3h) - **RELATIONSHIP**: The `household.js` schema has an `appliances` array with status and locking fields, but no API routes to access this data. We need endpoints to get/set appliance status.
2. - [ ] **Task-Appliance Linking** (Hatun, 3h) - **RELATIONSHIP**: The task schema has `applianceRequired` field and `applianceLockId`, but no logic to connect them. We need to implement the locking mechanism between tasks and appliances.
3. - [ ] **Auto-unlock Logic** (Finian, 2h) - **RELATIONSHIP**: The task schema middleware has a comment about "appliance auto-unlock logic" but it's not implemented. We need to actually unlock appliances when tasks reach status 4 (Completed).
4. - [ ] **Conflict Resolution** (Finian, 2h) - **RELATIONSHIP**: When multiple users try to lock the same appliance simultaneously, we need logic to handle conflicts and prevent double-booking.

---

### User Story 5: As a user, I want to immediately see new tasks as soon as they are posted

**Priority:** Medium
**Story Points:** 4
**Status:** Not Started

**Acceptance Criteria:**

- [ ] WebSocket connections for real-time updates
- [ ] Broadcast task creation/updates to household members
- [ ] Handle connection lifecycle
- [ ] Fallback to polling if WebSocket unavailable

**Tasks:**

1. - [ ] **WebSocket Server Setup** (Finian, 3h) - **RELATIONSHIP**: Currently no real-time communication exists. We need to add Socket.io (or similar) to `app.js` so multiple users in the same household see updates instantly.
2. - [ ] **Real-time Event Broadcasting** (Hatun, 2h) - **RELATIONSHIP**: Modify task API routes to emit events when tasks are created, updated, or deleted, so all connected clients receive updates.
3. - [ ] **Connection Management** (Jack, 2h) - **RELATIONSHIP**: Implement room-based connections where users join their household room and only receive updates relevant to their household.

### UI UPDATE OVERHAUL

Phase 1: Planning & Data Structure

Task 1.1: Define User and Task Data Models

    Description: Design the data structure to support user-specific tasks and household management.

    Acceptance Criteria: Clear object definitions for User, Task, and Household.

Task 1.2: Define Application Views

    Description: Plan the two main views and their purposes.

    Acceptance Criteria: Clear specification of what data appears in each view.

        View A: My Taskboard (Landing AFTER LOGGIN IN): Shows ALL tasks where assignedTo equals the logged-in user's ID

        View B: Household Management: Shows list of households user belongs to, with options to view household-specific tasks or create new households

Phase 2: UI Components & Layout

Task 2.1: Implement Navigation & Header

    Description: Create the top navigation bar with proper visual hierarchy.

    Acceptance Criteria:

        "My Taskboard" appears as the main/active item when on landing page

        "Household(s)" is clearly clickable for navigation

        Modern styling matching the provided image

Task 2.2: Build "My Taskboard" Landing Page

    Description: Create the task board interface that filters tasks for the logged-in user.

    Subtasks:

        2.2.1: Implement the action bar with "Add Task", "Filter" buttons

        2.2.2: Create the four task status columns that will display user's tasks

        2.2.3: Add user greeting/welcome message (e.g., "John's Taskboard")

    Acceptance Criteria: Layout matches the provided image, ready to display user-specific tasks

Task 2.3: Build Household Management Page

    Description: Create the page that appears when clicking "Household(s)".

    Acceptance Criteria:

        Page header: "Your Households"

        Grid/list of household cards the user is a member of

        Each household card shows: household name, member count, task statistics

        "+ Create a Household" button prominently displayed

        "View Household Tasks" button on each household card

Phase 3: Core Functionality & Data Flow

Task 3.1: Implement Authentication State

    Description: Set up logic to track the currently logged-in user.

    Acceptance Criteria:

        Current user object is stored in application state

        UI can access user ID for filtering tasks

Task 3.2: Implement Task Filtering for "My Taskboard"

    Description: Write the logic to filter and display only tasks assigned to the current user.

    Acceptance Criteria:

        When on "My Taskboard" view, only tasks where task.assignedTo === currentUser.id are displayed

        Task counts in column headers reflect user's tasks only

        Tasks are grouped by status correctly

Task 3.3: Implement View Routing/Navigation

    Description: Make the navigation between "My Taskboard" and "Households" work seamlessly.

    Acceptance Criteria:

        Clicking "My Taskboard" in nav always returns to landing page with user's tasks

        Clicking "Household(s)" shows household management page

        Browser URL updates appropriately (if using SPA routing)

Task 3.4: Implement Household Task View

    Description: Create functionality to view all tasks for a specific household.

    Acceptance Criteria:

        Clicking "View Household Tasks" on a household card shows a task board

        This view displays ALL tasks for that household (not filtered by user)

        Header indicates which household's tasks are being viewed

Phase 4: Data Management & Advanced Features

Task 4.1: Implement Task Creation

    Description: Build the "Add Task" functionality for both contexts.

    Subtasks:

        4.1.1: Add Task from "My Taskboard": Pre-fills current user as assignee

        4.1.2: Add Task from Household view: Allows selecting assignee from household members

    Acceptance Criteria: New tasks are created with correct assignee and household context

Task 4.2: Implement Household Management

    Description: Build household creation and membership management.

    Acceptance Criteria:

        "+ Create Household" opens form to create new household

        New households automatically add creator as a member

        Ability to invite other users to household (stretch goal)

Task 4.3: Implement Task Status Updates

    Description: Allow task status changes via drag-and-drop or buttons.

    Acceptance Criteria: Users can move tasks between columns, updating the task status

Task 4.4: Implement Filtering & Search

    Description: Build the Filter functionality shown in the image.

    Acceptance Criteria: Users can filter tasks by priority, due date, household, etc.

Phase 5: Polish & User Experience

Task 5.1: Add Visual Indicators

    Description: Enhance UI to show context and relationships.

    Acceptance Criteria:

        Tasks in "My Taskboard" show which household they belong to

        Different colors or badges for priority levels

        Visual distinction between user tasks and household tasks

Task 5.2: Implement Responsive Design

    Description: Ensure the application works well on mobile and tablet devices.

    Acceptance Criteria: Task board columns stack appropriately on smaller screens

Task 5.3: Add Loading States & Error Handling

    Description: Improve user experience during data operations.

    Acceptance Criteria:

        Loading spinners when fetching data

        Error messages for failed operations

        Empty states when no tasks/households exist

## Sprint Schedule

### Week 1 (Oct 21-25)

- **Monday:** Sprint planning, database connection, auth setup
- **Tuesday-Thursday:** Core task and appliance API implementation
- **Friday:** Mid-sprint check-in, real-time features setup

### Week 2 (Oct 28-Nov 1)

- **Monday-Wednesday:** Automation systems, rotation API, notification framework
- **Thursday:** Code freeze, API testing, documentation
- **Friday:** Sprint review, API demo, retrospective

---

## Definition of Done

A user story is done when:

- [ ] All tasks completed
- [ ] Code reviewed and approved
- [ ] API tests passing
- [ ] Acceptance criteria met
- [ ] API documentation updated
- [ ] Merged to main branch
- [ ] Deployed and verified

---

## Risks & Mitigation

| Risk                           | Impact | Likelihood | Mitigation                                    |
| ------------------------------ | ------ | ---------- | --------------------------------------------- |
| OAuth configuration issues     | High   | Medium     | Start early, pair programming                 |
| Database connection problems   | High   | Low        | Test connection first day                     |
| API integration complexity     | Medium | Medium     | Clear API contracts, frequent integration     |
| Real-time feature performance  | Medium | Medium     | Load test WebSocket connections               |
| Appliance locking logic errors | Medium | High       | Extensive unit testing for conflict scenarios |

---

## Daily Standup Schedule

**When:** Every class day, first 10 minutes
**Format:** Each person shares:

- What I did
- What I'm doing today
- Any blockers

---

## Daily Standup Schedule

**When:** 8:00pm Everyday
**Format:**
Voice Call or text teams chat

---

## Notes

[Add team notes, decisions, changes as sprint progresses]
