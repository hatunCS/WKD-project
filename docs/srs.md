## 1. Project Overview (1-2 pages)

Develop a task-management app that caters to a variety of lifestyles to supplement effective productivity for one or multiple users.

### Project name and team members

YouKanDoIt created by Anas Albezreh, Hatun Mullins, Devon Gay, Logan Caraballo, Finian McEnerney, and Jack Mulcunry

### Problem statement from your design brief

Families and multi-person households struggle with coordinating shared chores, tasks, and resources because existing tools are either too complex, require constant manual updating, or don't provide clear visibility into resource availability. This prevents them from maintaining organized household routines and causes last-minute scrambling, missed responsibilities, and unnecessary stress.

### Who will use your app and how it helps them

    Primary users - main target audience
    Secondary users - occasional or administrative users
    System users - technical/admin roles

## 2. User Stories (1-2 pages)

Must Have (Critical for MVP)

    Real-time availability display – Show which shared resources (washer, bathroom, chores) are in use right now.


    Completion time tracking – Display exact end times for laundry or other tasks so users know when to return.


    Quick actions (claim slot, mark done) – Two-tap actions that keep the app simple and fast to use.


    Fair rotation system – Automatic “who’s next” rotation for chores to prevent pile-ups and conflicts.


Should Have (Important but not critical)

    Timers for chores and bills – Built-in countdowns and alerts to prevent lateness or missed responsibilities.

    Auto-rollover tasks – Incomplete tasks automatically shift to the next day.

    SMS reminders – Notifications delivered by text message for users who don’t check push notifications.

Could Have (Nice to have)

    verdue carry-forward – Automatically moves overdue items to the current day’s task list.

    Actionable notifications – Ability to complete or claim chores directly from the notification.

    Simple design mode – Ultra-simple interface for non-tech users to ensure everyone adopts it.

Won't Have (Future versions)

    Offline mobile mode – Allow full use of the app without internet connectivity.

What users want to accomplish

### At least 10 user stories in format: "As a [user], I want [goal] so that [benefit]" + Group by user type (e.g., student, instructor, admin)

Acceptance Criteria:

Student / Dorm Resident
   
    As a dorm resident, I want to see washer or bathroom availability so that I can avoid to have to wait for others.

    As a dorm resident, I want exact completion times for laundry so that I know when to come back and not have to wait.


Roommate (Adults)
   
    As a roommate, I want two tap actions (claim slot, mark done) so that the app never feels like extra work and should be easy.

    As a roommate, I want timers for laundry and bills so that we stop arguing about lateness and missed payments.


Parent / Household Organizer
   
    As a parent, I want tasks to auto-roll to the next day so that nothing important gets forgotten.

    As a parent, I want SMS reminders instead of app push so that I actually see the updates.


Spouse / Young Couple
  
    As a spouse, I want overdue items to carry forward automatically so that I don’t rebuild my task list daily.

    As a spouse, I want to act directly from a notification so that I can manage chores quickly without opening the app.


Large Household / Housemates
   
    As a housemate, I want fair rotation with clear “who’s next” so that chores don’t pile up.

    As a housemate, I want the app to be extremely simple so that everyone, even non-tech users, will use it.


## 3. Features & Requirements (2-3 pages)

What your app must do

### Core features (minimum 5 from design brief)

Visual Task Board
Drag-and-drop interface with color-coded priorities and status columns (To Do, Doing, Done)
Resource Status Tracking
Real-time visibility into appliance availability with exact completion timers
One-tick Completion System
Ultra-simple task checking that requires minimal effort to update status
Role based access
There are different levels of user privileges based on if you are marked as the admin/owner of a household
Households
Users can be a member of one or more “households”, these households act as groups. Users can only see, edit, and create tasks for households which they are a part of (assuming they have the correct user privileges to do so).

### Technical requirements (mandatory minimums below)

Visual Task Board
Users need to be able to create tasks and specify task parameters by clicking a button in the UI
Task parameters include:
The title which will be displayed on the box within the UI which links to the detailed view of the task. (Required Field)
The priority level for said task (Low, Medium, Urgent) (Optional Field)
The description of the task (Optional Field)
Who the task is assigned to (Optional Field)

User tasks need to be displayed in the UI as a box labeled as the assigned Title, in one of 5 columns
Backlog (only seen by clicking through from main page, see wireframe)
To Do
Doing
Pending Review
Finished (only seen by clicking through from main page, see wireframe)

Resource Tracking

-mult households, seeing overall household tasks vs individual tasks, invitation system to households,

### Non-functional requirements (performance, security, usability)

The app shouldn’t be clunky or slow, everything about it should be quick and one or two clicks to create/complete tasks.
Have to test different methods of creating tasks/storing tasks that are used often so they can be used easier (prevents tedious repetition of making tasks over and over)
If app is slow or clunky it will be outclassed by current methods (word of mouth, texting, other calendar/planning apps)
Security will be important particularly when storing personal user tasks.
The purpose of a personal calendar along with the shared household calendars would be that you may have tasks that you don’t want other people to know about.
Personalized tasks will require special attention as to be certain they aren’t accidentally revealed to the household or leaked in association with the user accounts. This could cause a lot of unhappy users if their personal tasks are being made publicly available.

## 4. System Design (2-3 pages)

How your app will work technically

### User Interface Mockup/Wireframes

Wireframe uploaded to Github due to fine-detail image.
[First Draft Wireframe](../docs/wireframes/wireframe_1.png)

### Database Design (what data you’ll store)

User profiles, household profiles, tasks, login credentials, backlog of all tasks, current tasks, User roles with permissions to certain views. Views,

### System Architecture (how pieces connect)

1.  Client Tier (Frontend)

    Purpose: The user-facing application running in the web browser. It is responsible for the UI, user interactions, and presenting data.

    Key Responsibilities:

        Render the Visual Task Board with columns (To Do, Doing, etc.) and draggable task cards.

        Handle user input for creating/editing tasks and managing households.

        Manage client-side state (e.g., which task is being dragged, form data).

        Make HTTP requests to the Server API to fetch or modify data.

        Receive real-time updates via WebSockets (for features like live task updates in a shared household).

    Interaction:

        Communicates exclusively with the Server Tier via a defined REST API over HTTPS. It never talks directly to the database.

2.  Server Tier (Backend API - Node.js/Express, Python/Django, etc.)

    Purpose: Acts as the intermediary between the Client and the Database. It contains the business logic, handles authentication, authorization, and processes all data requests.

    Key Components & Responsibilities:

        REST API Endpoints: A collection of well-defined routes (e.g., /api/tasks, /api/households, /api/auth).

        Authentication Middleware: Intercepts every request to validate the user's JSON Web Token (JWT), ensuring they are logged in.

        Authorization Logic: After authentication, it checks if the user has the required role/permissions (e.g., "Is this user a member of the household they are trying to view?" or "Is this user an admin for this task operation?"). This is critical for enforcing Role-Based Access Control and Household segregation.

        Business Logic Controllers: Handle the core application logic:

            Calculating "exact completion timers" for the Resource Tracking feature.

            Processing the "One-tick Completion" action.

            Managing the invitation system for households.

        Data Validation & Sanitization: Ensures all incoming data is correct and safe before sending it to the database.

        Database Layer (ORM/ODM): Uses an ORM like Prisma or Sequelize (for Node.js) to translate JavaScript code into secure SQL queries, preventing injection attacks.

    Interaction:

        Receives HTTP requests from the Client.

        Processes the request through middleware and controllers.

        Executes validated and secure queries against the Database.

        Sends a structured JSON response back to the Client.

3.  Data Tier (Database - PostgreSQL)

    Purpose: To persistently and reliably store all application data.

    Key Tables & Relationships (as per your design):

        Users: Stores user profiles and login credentials (hashed passwords).

        Households: Stores household profiles.

        UserHouseholds (Junction Table): A many-to-many table that links Users to Households and stores their role (e.g., 'admin', 'member') in that household. This is the core of your permission system.

        Tasks: Stores all task data. Crucially, it contains a household_id foreign key to enforce which household a task belongs to. It also has fields for assigned_to (linking to a User), priority, status (which determines its column), etc.

    Interaction:

        Receives only SQL queries from the Server Tier's ORM.

        Returns data sets (rows) to the Server Tier.

Data Flow Example: "User Moves a Task to 'Done'"

This sequence illustrates how the pieces connect for a key feature, incorporating your non-functional requirements for speed and security.

    User Action: A user drags a task card from the "Doing" column and drops it into the "Done" column. This is the "One-tick Completion" in action.

    Client Handling: The frontend code immediately updates the UI to reflect the change (for perceived speed). It then sends an HTTP PATCH request to the backend at an endpoint like PATCH /api/tasks/:taskId.

        Request Body: { "status": "Finished" }

        The request includes the user's JWT in the Authorization header.

    Server Processing:

        Authentication: The server's Auth Middleware validates the JWT. If invalid, it returns a 401 Unauthorized error.

        Authorization: The server's controller for the PATCH /api/tasks/:taskId endpoint loads the task from the database. It then checks if the current user (from the JWT) is a member of the task's household (by joining through the UserHouseholds table). If not, it returns a 403 Forbidden error. This enforces Household security and ensures personalized tasks are kept private.

        Business Logic: The controller updates the task's status to "Finished" and records the completion timestamp (for Resource Tracking).

        Database Update: The ORM generates a SQL UPDATE query to persist the new status and timestamp to the Tasks table in the Database.

    Real-Time Update (Optional for MVP): The server can then publish a "task-updated" event to a WebSocket channel for that specific household. All other connected clients in the same household receive the update and move the task in their UI in real-time.

    Response: The server sends a 200 OK response back to the original client, confirming the update.

    Confirmation: The client may show a subtle success indicator, but the UI is already updated, making the app feel fast and responsive, as required by your non-functional requirements.

This architecture cleanly separates the work of your assigned teams (Frontend, Backend, Database) and provides a solid foundation for building, testing, and scaling your application.

## 5. Implementation plan (1 page)

### Timeline & implementation

Sprint 1 (0ct 14 - 21):  
Milestone: Foundation  
Description: setup basic visual taskboard app as well as user & profile setup

Sprint 2(Oct 28 - Nov 4):  
Milestone: Key Features  
Description: completion of key features such as, resource tracking, one-tic task completion, etc..

Sprint 3(Nov 11 - 18):  
Milestone: refinement  
Description: refining key features to get MVP ready for presentation

### Who does what:

Database: Logan, Fin  
Frontend: Anas, (Devon), (Jack)  
Backend: Hatun, (Devon), (Jack)

### Testing and deployment

Placeholder
