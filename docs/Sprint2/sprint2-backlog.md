# Sprint 2 Backlog - Team [WKD Inc]

**Sprint Duration:** October 25 - November 4th, 2024
**Sprint Goal:** Implement user authentication, basic task system, and drag-drop functionality for MVP

---

## Team Capacity

| Team Member | Available Hours | Assigned Hours | Remaining |
| ----------- | --------------- | -------------- | --------- |
| Logan       | 18h             | 6h             | 12h       |
| Finian      | 18h             | 6h             | 12h       |
| Devon       | 18h             | 6h             | 12h       |
| Hatun       | 18h             | 8h             | 10h       |
| Anas        | 18h             | 8h             | 10h       |
| Jack        | 18h             | 8h             | 10h       |
| **Total**   | **108h**        | **42h**        | **66h**   |

---

## User Stories & Tasks

### User Story 1: As a user, I want to log into the app so I can access my personal task board

**Priority:** Critical
**Story Points:** 8
**Status:** Not Started

**Acceptance Criteria:**

- [ ] MongoDB connected and serving real user data
- [ ] Google OAuth authentication working with simple login flow
- [ ] Protected routes require authentication
- [ ] Users stay logged in across page refreshes

**Tasks:**

1. - [ ] **Database Connection Setup** (Logan, 3h) - **RELATIONSHIP**: Connect `app.js` to MongoDB so user and task data persists
2. - [ ] **Passport OAuth Configuration** (Devon, 3h) - **RELATIONSHIP**: Setup Google OAuth strategy for simple user login
3. - [ ] **Session Management** (Devon, 2h) - **RELATIONSHIP**: Configure `express-session` to maintain login state
4. - [ ] **User Authentication Integration** (Hatun, 2h) - **RELATIONSHIP**: Connect Passport to user schema for login/logout

---

### User Story 2: As a user, I want to create and manage tasks so I can track my work

**Priority:** Critical
**Story Points:** 7
**Status:** Started

**Acceptance Criteria:**

- [ ] "Add Task" button creates new tasks in database

- [ ] Tasks display in correct status columns

- [ ] Task data persists across page reloads

- [ ] Basic task validation prevents errors

- [ ] Tasks with appliances auto-lock when moved to In Progress

- [ ] Subtasks can be added to break down complex tasks

Tasks:

1. - [ ] **Task CRUD Implementation** (Hatun, 4h) - **RELATIONSHIP:** Replace placeholder task routes with real database operations

2. - [ ] **Task Input Validation** (Finian, 2h) - **RELATIONSHIP:** Add validation to prevent empty tasks and invalid status

3. - [ ] **Task Error Handling** (Finian, 2h) - **RELATIONSHIP:** Consistent error responses for task operations

4. - [ ] Task Status Management (Hatun, 2h) - **RELATIONSHIP:** Ensure tasks save and load with correct status values

5. - [ ] Appliance Auto-Lock Feature (Finian, 3h) - **RELATIONSHIP:** When task with applianceRequired moves to "In Progress", automatically lock the associated appliance and prevent other tasks from using it

6. - [ ] Subtask System Implementation (Logan, 4h) - **RELATIONSHIP:** Add subtask array to task schema, create endpoints for adding/removing/completing subtasks, display subtasks in task cards

---

### User Story 3: As a user, I want to drag tasks between columns so the app feels easy to use

**Priority:** Critical
**Story Points:** 6
**Status:** Not Started

**Acceptance Criteria:**

- [ ] Tasks can be dragged between all four columns
- [ ] Task status updates when moved to new column
- [ ] Visual feedback shows drag states
- [ ] Status changes persist to database

**Tasks:**

1. - [ ] **Drag & Drop Library Setup** (Jack, 3h) - **RELATIONSHIP**: Implement drag-drop functionality for task cards
2. - [ ] **Status Update Integration** (Anas, 3h) - **RELATIONSHIP**: Connect drag events to task status API calls
3. - [ ] **Visual Drag States** (Jack, 2h) - **RELATIONSHIP**: Add visual feedback during dragging operations
4. - [ ] **Drag Persistence** (Anas, 2h) - **RELATIONSHIP**: Ensure dragged positions save to database

---

### User Story 4: As a user, I want the app to match the design so it's intuitive to use

**Priority:** High
**Story Points:** 5
**Status:** Not Started

**Acceptance Criteria:**

- [ ] UI matches the provided design image exactly
- [ ] All four task columns display correctly
- [ ] Navigation works between main pages
- [ ] Responsive layout works on different screens

**Tasks:**

1. - [ ] **UI Layout Overhaul** (Jack, 4h) - **RELATIONSHIP**: Restyle entire app to match provided design image
2. - [ ] **Task Board Columns** (Anas, 3h) - **RELATIONSHIP**: Implement the four status columns with proper styling
3. - [ ] **Navigation Implementation** (Anas, 2h) - **RELATIONSHIP**: Make nav links functional between pages
4. - [ ] **Responsive Design** (Jack, 2h) - **RELATIONSHIP**: Ensure UI works on mobile and desktop

---

## Sprint Schedule

### Week 1 (Oct 25-29)

- **Monday-Tuesday:** Database + Authentication setup
- **Wednesday-Thursday:** Task CRUD + Basic UI
- **Friday:** Integration checkpoint - Login + Tasks working

### Week 2 (Oct 30-Nov 4)

- **Monday-Tuesday:** Drag-drop implementation
- **Wednesday-Thursday:** UI polish and integration testing
- **Friday:** Final demo preparation and bug fixes

---

## Definition of Done

A user story is done when:

- [ ] All tasks completed
- [ ] Code reviewed and approved
- [ ] Acceptance criteria met
- [ ] Feature works end-to-end
- [ ] No breaking changes to existing functionality

---

## Risks & Mitigation

| Risk                            | Impact | Likelihood | Mitigation                                  |
| ------------------------------- | ------ | ---------- | ------------------------------------------- |
| OAuth configuration issues      | High   | Medium     | Start authentication first, pair program    |
| Drag-drop library conflicts     | Medium | Medium     | Use simple, well-documented library         |
| UI/backend integration problems | High   | High       | Daily integration testing, mock data first  |
| Database connection issues      | High   | Low        | Test connection immediately, fallback plans |

---

## Daily Standup Schedule

**When:** 8:00pm Everyday  
**Format:** Voice call or teams chat

- What I completed yesterday
- What I'm working on today
- Any blockers or needs

---

## Notes

- Focus only on the 3 core features: Login, Tasks, Drag-Drop
- Defer all other features to future sprints
- Priority is working MVP by November 4th
- PRIOR SPRINT 2 BACKLOG OVERSPENT TIME BUDGET BY 200%!!!!!!!!! IMPOSSIBL
