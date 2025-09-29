## 1. Project Overview (1-2 pages)

What you're building and why

### Project name and team members

Placeholder

### Problem statement from your design brief

Placeholder

### Who will use your app and how it helps them

Placeholder

## 2. User Stories (1-2 pages)

What users want to accomplish

### At least 10 user stories in format: "As a [user], I want [goal] so that [benefit]"

Placeholder

### Group by user type (e.g., student, instructor, admin)

Placeholder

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

Placeholder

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
