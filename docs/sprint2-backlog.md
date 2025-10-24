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
- [ ] User sessions persist across requests
- [ ] Protected API routes require authentication
- [ ] Clean, consistent API responses with clear error messages

**Tasks:**

1. - [ ] **Database Connection Setup** (Logan, 3h) - **RELATIONSHIP**: Currently `app.js` has no database connection. We need to connect the existing Mongoose schemas (`user.js`, `tasks.js`, `household.js`) to a live MongoDB database so API routes can return real data instead of placeholders.
2. - [ ] **Passport OAuth Configuration** (Devon, 4h) - **RELATIONSHIP**: `package.json` shows Passport and Google OAuth packages installed but not configured. We need to implement the authentication strategy so users can log in with Google instead of the current placeholder login system.
3. - [ ] **Session Management** (Charlie, 2h) - **RELATIONSHIP**: `express-session` is installed but not used. We need to configure sessions to maintain user login state across page refreshes and API calls.
4. - [ ] **Route Protection Middleware** (Emma, 2h) - **RELATIONSHIP**: Currently all API routes in `routes/` folder are publicly accessible. We need to add authentication middleware to protect household and task data.
5. - [ ] **User Model Integration** (Alice, 2h) - **RELATIONSHIP**: The `user.js` schema exists but isn't connected to authentication. We need to link Passport authentication to save/retrieve users from the database.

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

1. - [ ] **Task CRUD Implementation** (Alice, 4h) - **RELATIONSHIP**: `routes/tasks.js` currently returns placeholder JSON. We need to replace these with real database operations using the `tasks.js` schema that already defines status enums (0-4) and task structure.
2. - [ ] **Input Validation** (Bob, 2h) - **RELATIONSHIP**: `express-validator` is installed but not used. We need to add validation to task creation/updates to match the schema constraints (title max 48 chars, status 0-4, etc.).
3. - [ ] **Error Handling & Responses** (David, 2h) - **RELATIONSHIP**: Current API routes don't handle errors properly. We need consistent error responses for invalid data, missing tasks, or database errors.
4. - [ ] **Task Status Update Endpoint** (Charlie, 3h) - **RELATIONSHIP**: The task schema has status field (0=Backlog, 1=To Do, 2=In Progress, 3=In Review, 4=Completed) but no dedicated endpoint for status changes. This enables drag-and-drop functionality.

---

### User Story 3: As a user, I want to see washer or bathroom availability so that I can avoid having to wait for others

**Priority:** High
**Story Points:** 6
**Status:** Not Started

**Acceptance Criteria:**

- [ ] API endpoints to check appliance availability status
- [ ] Lock appliance to specific task functionality
- [ ] Automatically unlock on task completion
- [ ] Track appliance usage history
- [ ] Handle concurrent access conflicts

**Tasks:**

1. - [ ] **Appliance Status Endpoints** (Charlie, 3h) - **RELATIONSHIP**: The `household.js` schema has an `appliances` array with status and locking fields, but no API routes to access this data. We need endpoints to get/set appliance status.
2. - [ ] **Task-Appliance Linking** (Frank, 3h) - **RELATIONSHIP**: The task schema has `applianceRequired` field and `applianceLockId`, but no logic to connect them. We need to implement the locking mechanism between tasks and appliances.
3. - [ ] **Auto-unlock Logic** (Emma, 2h) - **RELATIONSHIP**: The task schema middleware has a comment about "appliance auto-unlock logic" but it's not implemented. We need to actually unlock appliances when tasks reach status 4 (Completed).
4. - [ ] **Conflict Resolution** (Alice, 2h) - **RELATIONSHIP**: When multiple users try to lock the same appliance simultaneously, we need logic to handle conflicts and prevent double-booking.

---

### User Story 4: As a user, I want to see when a shared resource is locked and when it is scheduled to be unlocked, so that I can plan my time effectively and avoid waiting

**Priority:** High
**Story Points:** 5
**Status:** Not Started

**Acceptance Criteria:**

- [ ] API returns locked status and estimated unlock time
- [ ] Track appliance locking duration
- [ ] Provide unlock scheduling information
- [ ] Handle task completion time estimates

**Tasks:**

1. - [ ] **Appliance Lock Time Tracking** (Emma, 3h) - **RELATIONSHIP**: The appliance schema has `lockedAt` timestamp but no logic to calculate unlock times. We need to estimate completion based on task data and provide this via API.
2. - [ ] **Unlock Scheduling API** (Frank, 2h) - **RELATIONSHIP**: We need endpoints that return not just current status but predicted unlock times, so users can plan around appliance availability.
3. - [ ] **Appliance Status Detail Endpoints** (David, 2h) - **RELATIONSHIP**: Extend appliance APIs to return detailed information including who locked it, when, and estimated completion time.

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

1. - [ ] **WebSocket Server Setup** (David, 3h) - **RELATIONSHIP**: Currently no real-time communication exists. We need to add Socket.io (or similar) to `app.js` so multiple users in the same household see updates instantly.
2. - [ ] **Real-time Event Broadcasting** (Charlie, 2h) - **RELATIONSHIP**: Modify task API routes to emit events when tasks are created, updated, or deleted, so all connected clients receive updates.
3. - [ ] **Connection Management** (Frank, 2h) - **RELATIONSHIP**: Implement room-based connections where users join their household room and only receive updates relevant to their household.

---

### User Story 6: As a user, I want tasks to auto-roll to the next day so that nothing important gets forgotten

**Priority:** Medium
**Story Points:** 5
**Status:** Not Started

**Acceptance Criteria:**

- [ ] API service for auto-rolling overdue tasks
- [ ] Configurable rollover time (e.g., midnight)
- [ ] Track task rollover history
- [ ] Handle task priority during rollover

**Tasks:**

1. - [ ] **Daily Task Rollover Service** (Emma, 3h) - **RELATIONSHIP**: Create a background service that runs daily to find incomplete tasks with due dates and move them to the current day while maintaining their status and priority.
2. - [ ] **Rollover Configuration API** (Bob, 2h) - **RELATIONSHIP**: Add settings to control rollover behavior (what time it runs, which statuses get rolled over, etc.).
3. - [ ] **Task Priority Handling** (Alice, 2h) - **RELATIONSHIP**: Ensure that when tasks roll over, high-priority tasks (priority 3) get appropriate attention in the new day.

---

### User Story 7: As a user, I want fair rotation with clear "who's next" so that chores don't pile up

**Priority:** Medium
**Story Points:** 4
**Status:** Not Started

**Acceptance Criteria:**

- [ ] Rotation algorithm API for fair task assignment
- [ ] Track assignment history per user
- [ ] Suggest next assignee based on rotation
- [ ] Support manual assignment override

**Tasks:**

1. - [ ] **Rotation Algorithm API** (Bob, 3h) - **RELATIONSHIP**: Create logic that suggests the next assignee based on who has done the least tasks recently, using the existing task assignment history.
2. - [ ] **Assignment History Tracking** (Alice, 2h) - **RELATIONSHIP**: Extend the task schema or create tracking to record who completed which tasks and when, to enable fair rotation.
3. - [ ] **Next Assignee Endpoint** (Charlie, 2h) - **RELATIONSHIP**: Create API endpoint that returns the suggested next person for a given task type or household.

---

### User Story 8: As a user, I want recurring notification for specific users or households

**Priority:** Low
**Story Points:** 3
**Status:** Not Started

**Acceptance Criteria:**

- [ ] API for creating notification records
- [ ] Schedule reminder logic
- [ ] Support for recurring notification patterns
- [ ] Household-level notification settings

**Tasks:**

1. - [ ] **Notification Model & Endpoints** (Frank, 2h) - **RELATIONSHIP**: Create a new notification schema and API routes for creating and managing notifications, since this doesn't exist in current codebase.
2. - [ ] **Reminder Scheduling API** (David, 2h) - **RELATIONSHIP**: Implement logic to schedule reminders based on task due dates or recurring patterns.
3. - [ ] **Recurring Notification Framework** (Charlie, 2h) - **RELATIONSHIP**: Support for notifications that repeat daily, weekly, or monthly for regular chores.

---

### User Story 9: As a user, I want the option to receive SMS reminders instead of app push so that I actually see the updates

**Priority:** Low
**Story Points:** 2
**Status:** Not Started

**Acceptance Criteria:**

- [ ] SMS notification preference API
- [ ] Placeholder for SMS integration framework
- [ ] User notification settings management

**Tasks:**

1. - [ ] **Notification Preferences API** (Frank, 2h) - **RELATIONSHIP**: Extend the user schema to include notification preferences (SMS vs app) and create API to manage these settings.
2. - [ ] **SMS Integration Framework** (Emma, 2h) - **RELATIONSHIP**: Create the structure for SMS notifications (could use Twilio or other service later) - initially just a placeholder that logs to console.

---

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

## Notes

- **Focus**: Pure backend development - no UI tasks
- **API First**: All features delivered as RESTful/WebSocket APIs
- **Documentation**: Each API endpoint must be documented
- **Testing**: Backend unit tests required for all new features
- **Buffer**: 27h reserved for debugging and unexpected backend challenges
- **Priority Order**: Authentication → Task Management → Appliance System → Real-time → Automation

## Daily Standup Schedule

**When:** 8:00pm Everyday
**Format:**
Voice Call or text teams chat

---

## Notes

[Add team notes, decisions, changes as sprint progresses]
