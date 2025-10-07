## 1. Project Overview (1-2 pages)

Develop a task-management app that caters to a variety of lifestyles to supplement effective productivity for one or multiple users.

### Project name and team members

YouKanDoIt created by Anas Albezreh, Hatun Mullins, Devon Gay, Logan Caraballo, Finian McEnerney, and Jack Mulcunry

### Problem statement from your design brief

Families and multi-person households struggle with coordinating shared chores, tasks, and resources because existing tools are either too complex, require constant manual updating, or don't provide clear visibility into resource availability. This prevents them from maintaining organized household routines and causes last-minute scrambling, missed responsibilities, and unnecessary stress.

### Who will use your app and how it helps them

People who live in shared living spaces, such as apartments, multifamily homes, or dorms.

## 2. User Stories (1-2 pages)

User Stories:

    As a user, I want to see washer or bathroom availability so that I can avoid having to wait for others.

    As a user, I want to see when a shared resource is locked and when it is scheduled to be unlocked, so that I can plan my time effectively and avoid waiting.

    As a user, I want drag and drop so that the app never feels like extra work and should be easy.

    As a user, I want reccuring notification for specific users or households.

    As a user, I want tasks to auto-roll to the next day so that nothing important gets forgotten.

    As a user, I want the option to recieve SMS reminders instead of app push so that I actually see the updates.

    As a user, I want overdue items to carry forward automatically so that I don’t rebuild my task list daily.

    As a user, I would like to immediately see new tasks as soon as they are posted.

    As a user, I want fair rotation with clear “who’s next” so that chores don’t pile up.

    As a user, I want the app to be extremely simple so that everyone, even non-tech users, will use it.

## 3. Acceptance Criteria

-Utility Availability

-Visually update task to show resource availbility

-Resource is locked when in use and notification is sent out to the house // group

-Reminders

### Core features (minimum 5 from design brief)

Visual Task Board
Drag-and-drop interface with color-coded priorities and status columns (To Do, Doing, Done).
Resource Status Tracking
Real-time visibility into appliance availability, including lock state (locked/unlocked), the task currently holding the lock, and the scheduled unlock time.
One-tick Completion System
Ultra-simple task checking that requires minimal effort to update status.
Role based access
There are different levels of user privileges based on if you are marked as the admin/owner of a household.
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

-mult households, seeing overall household tasks vs individual tasks, invitation system to households.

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
[Wireframe](../docs/wireframes/wireframe_1.png)

### Database Design (what data you’ll store)

The application will use MongoDB, a NoSQL document database. Data will be stored in collections of JSON-like documents, optimized for the application's read patterns.

Core Collections:

    Users Collection

        Stores user credentials and profile information.

    Households Collection
        The core aggregate for grouping users and shared resources.

    Tasks Collection

    Stores all individual and household tasks.

### System Architecture (how pieces connect)

The application will follow a 3-Tier Architecture with a real-time layer, designed specifically for a MongoDB backend. This ensures a clear separation of concerns, scalability, and a responsive user experience.

1.  Client Tier (Frontend)

    Purpose: The user-facing application running in the web browser. It is responsible for rendering the UI, handling user interactions, and managing client-side state.

    Key Responsibilities:

        Render the Visual Task Board with draggable task cards and columns.

        Provide forms for creating/editing tasks and managing households.

        Maintain a persistent WebSocket connection to the server for real-time updates.

        Send HTTP requests to the Server API for data mutations.

    Interaction: Communicates exclusively with the Server Tier over HTTPS and WebSockets.

2.  Server Tier (Backend API)

    Purpose: To host the business logic, handle authentication, authorize requests, and serve as the gateway to the database. It is built with Node.js/Express, using Mongoose as an Object Data Modeling (ODM) library for MongoDB.

    Key Components & Responsibilities:

        RESTful API Endpoints: A structured set of routes (e.g., /api/tasks, /api/households, /api/auth) to handle CRUD operations.

        Authentication Middleware: Validates a user's JSON Web Token (JWT) on each request.

        Authorization Logic: Checks user permissions against household membership (stored in the households.members array) and roles to enforce access control.

        Real-Time Service (Socket.IO): Manages WebSocket connections, broadcasting events (e.g., taskUpdated, resourceLocked) to all relevant clients in a household.

        Notification Engine: Processes and sends SMS and push reminders based on task due dates and user preferences.

        Business Logic Controllers: Handle core features:

            Resource Locking: Atomically updating task status and appliance availability.

            Task Auto-Rollover: Moving overdue tasks to the next day.

            Invitation System: Validating invite codes and adding users to households.

    Interaction: Receives requests from the Client, executes complex business logic, performs optimized queries against the MongoDB database, and sends responses back to the Client.

3.  Data Tier (MongoDB)

    Purpose: To provide a persistent, scalable, and high-performance data store.

    Key Characteristics:

        Document Model: Data is stored in flexible JSON documents, allowing for embedded data (like households.resources) which reduces the need for complex joins.

        Query Efficiency: The schema is designed to serve the most common queries (e.g., "get all tasks for a household") quickly, often requiring a single query based on householdId.

        Scalability: Native support for horizontal scaling through sharding.

    Interaction: Accepts and processes commands from the Server Tier via the native MongoDB driver and Mongoose ODM.

### Data Flow Example: "User Locks and Unlocks a Shared Resource"

Part 1: User Locks a Resource

User Action: A user opens the "Do Laundry" task and clicks a dedicated "Lock Washing Machine" button.

Client Handling:

    The UI immediately shows the Washing Machine as "Locked" and associates it with the task.

    A POST /api/households/:householdId/resources/lock request is sent

Server Processing:

    Authentication & Authorization: The JWT is validated. The server checks that the user's ID is present in the members array of the household.

    Business Logic & Database Update:

        The server executes a database transaction to:

            Verify the resource's current status is "available".

            Update the households collection, setting the resource's status to "locked" and populating the lockedBy object with the taskId and taskTitle.

            Update the tasks collection, setting the task's linkedResource field to "Washing Machine".

    Real-Time Notification: The server uses the Socket.IO service to emit a resourceLocked event to all WebSocket connections associated with the household. The payload includes the resource name and the lockedBy information.

Real-Time Client Update: All other clients in the household instantly receive the resourceLocked event and update their UI to show the Washing Machine as "In Use" by the "Do Laundry" task.

Response: The server sends a 200 OK response to the original client, confirming the lock.

Part 2: User Unlocks a Resource

User Action: The user finishes their laundry and clicks a "Unlock Washing Machine" button, which is visible on the task card or in a dedicated resource panel.

Client Handling:

    The UI immediately updates, showing the resource as "Available" and disassociating it from the task.

    A POST /api/households/:householdId/resources/unlock request is sent

Server Processing:

    Authentication & Authorization: The JWT is validated. The server checks that the user is a member of the household. [Optionally, add a check to verify the user is the one who locked it.]

    Business Logic & Database Update:

        The server executes a database transaction to:

            Update the households collection, setting the resource's status back to "available" and setting the lockedBy object to null. [CHANGE: New database operation to clear the lock.]

            Update the tasks collection, finding the task that was using the resource and setting its linkedResource field to null. [CHANGE: New database operation to clean up the task association.]

    Real-Time Notification: The server emits a resourceUnlocked event to all WebSocket connections in the household. [CHANGE: New real-time event for unlocking.]

Real-Time Client Update: All clients in the household instantly receive the resourceUnlocked event and see the Washing Machine become "Available."

Response: The server sends a 200 OK response to the original client.

## 5. Implementation plan (1 page)

### Timeline & implementation

Sprint 1 (0ct 14 - 21): (Goals and deliverables)
Milestone: Foundation
User stories: 
US01 - resource availability
US02 - timed locking & unlocking
US03 - drag & drop        

Deliverables:
 Setup of Database, 
setup basic visual taskboard app with user & household profiles 
drag & drop functionality
color coded with priority list
Resource tracking with locking and un-locking of task         

Sprint 2(Oct 28 - Nov  4):
Milestone: Key Features         

User Stories:
US04: lots of notifications
US05: Autoroll tasks
US06: sms notifications
US07: overdue items carry         

Deliverables: 
Recurring notifications 
Automated task rollover
Multiple notification channel
Automated overdue-task rollover        

Sprint 3(Nov 11 - 25):
Milestone: refinement
User Stories:
US08: notifications of new tasks
US09: user task rotation maintenance        

Deliverables: 
Refining task notifications
Rotational Task Assignment System        
    
Sprint 4(Dec 1 -9):
Milestone: Polishing        

User Stories: 
US10: Simple app         

Deliverables:
Fix bugs 
Refine app for MVP        
    

### Who does what:

Logan: 
Database Design
Schema implementation        
Fin:
Database Design 
Data Loading
Performance tuning        
Anas:
Design and Styling
Core functionality        
Jack:
Component development 
Bug fixes 
Testing        
Hatun: 
API development 
Third-Party integration         
Devon:
API development 
Third-party integration
User-specific features (i.e) user profiles 


### Testing and Deployment:

Testing 
Manual: all team members test their code additions before committing to main 
Potential user tests: having outside users test app for bugs not seen by developers
Browser: test that app works in multiple different browsers and other devices like phone 
Test security: test user google Oath for protection of data         

Success Criteria:
No Critical bugs in core functions 
Satisfaction of all user stories 
App loads and performs as intended 
Positive feedback from users using app 

### Deployment Strategy

Deployment Environment 
Local development with hot reload 
MongoDB local database 

Production Environment 
Google cloud VM
PM2 manager
Nginx proxy
MongoDB database 

Deployment Process
Test locally on your environment 
Commit to github
Pull from git to GCP VM
Install dependencies to folder
Restart PM2 
Verify proper deployment  
