# Design Brief Template

**Team Name:** WKD Inc
**Date:** 9/16/25
**Team Members:** Devon Gay, Hatun Mullins, Finian McEnnerney, Jack Mulcunry, Logan Caraballo, Anas Albezreh

---

## EMPATHIZE Stage: Research Summary

## User Interviews Conducted

- **Total interviews:** 12
- **Interview period:** 9/9/25 - 9/16/25
- **User types:** Multi-generational families (ages 10-68), college roommates, couples with complex schedules, military families, and multi-person households with shared resources

## Key Research Insights

_Summarize the most important findings from your EMPATHIZE stage_

**Pattern 1:** Frustration with visibility and tracking of household tasks and schedules

- "I'm tired of being the only one who keeps track of the family schedule... If everyone else could take more responsibility it would be awesome." - P01, "Biggest frustration is remembering husband's work events... I had to scramble to put something together last minute" - P02

**Pattern 2:** Shared resources (laundry, car, appliances) cause coordination friction

- "I'd want it to tell me what time my loads were gonna be done instead of how long it takes just tell me it'll be done at 1:30" - P03, "Since there's a bunch of us in the house it'd be nice to know how long someone is gonna use the laundry machine" - P05

**Pattern 3:** Preference for simple, immediate notifications over complex apps

- "Text messages – I like seeing the ding notification on my phone. App notifications I swipe away without reading" - P01, "be simple. like two clicks max. if it's clunky I'd never use it" - P06

**Surprising Finding:** Negative perception of constant tracking and monitoring

- Evidence: "it seems a little almost utilitarian ... might cause some ... negative feelings ... having that information always available" - P04

---

## DEFINE Stage: Problem & User

### Problem Statement

Families and multi-person households struggle with coordinating shared chores, tasks, and resources because existing tools are either too complex, require constant manual updating, or don't provide clear visibility into resource availability. This prevents them from maintaining organized household routines and causes last-minute scrambling, missed responsibilities, and unnecessary stress.

### Primary User Personas

_Select your top 3-5 key user personas_

Neriman, 45, Family Manager

Main Goal:
Keep track of family schedules and chores without being the sole person responsible for remembering everything

Key Frustration:
Current methods (whiteboards, sticky notes, calendar apps) either get ignored or require too much maintenance

Current Behavior:
Tries multiple methods but reverts to memory, ends up nagging or doing tasks herself

Quote:
"I'm tired of being the only one who keeps track of the family schedule... If everyone else could take more responsibility it would be awesome."

Skyler, 24, Military Spouse

Main Goal:
Coordinate schedules with spouse and remember shared responsibilities despite different work schedules

Key Frustration:
Missing important events because information isn't communicated effectively or updated in real-time

Current Behavior:
Uses shared notes and tries to communicate verbally, but things still get missed

Quote:
"I like having post it notes that I can scratch off tasks as I go. It feels satisfying to have my task list all done by the end of the day."

Max, 21, Student with ADHD

Main Goal:
Remember tasks and get reminders that actually work for their cognitive style

Key Frustration:
Single notifications get missed or forgotten, complex apps require too much effort to maintain

Current Behavior:
Uses multiple tracking methods simultaneously (calendar, sticky notes, apps) hoping something will work

Quote:
"I wish I could make it so important things would notify me more than once cause I'll forget easy."

---

## IDEATE Stage: Solution Concept

### Solution Name

YouKanDoIt

### Key Features (3-5 main things it would do)

- **Feature 1:** Visual Task Board - Drag-and-drop interface with color-coded priorities and status columns (To Do, Doing, Done)
- **Feature 2:** Resource Status Tracking - Real-time visibility into appliance availability with exact completion timers
- **Feature 3:** One-tick Completion System - Ultra-simple task checking that requires minimal effort to update status

### User Value

Reduces household coordination stress by providing clear visibility into responsibilities and resource availability, with notification systems that actually work for busy families rather than adding to their cognitive load.

### Technical Approach

The application will be built as a progressive web app (PWA) with a responsive interface, ensuring smooth access across desktop, tablet, and mobile devices. The design emphasizes simplicity, speed, and privacy-conscious functionality, with technology choices supporting the three core features. In accordance with user research showing those as the most important pain points

The Visual Task Board will use a drag-and-drop frontend interface built with lightweight JavaScript frameworks. Tasks will appear in color-coded status columns (To Do, Doing, Done), with priority indicators integrated directly into the board for clarity. To support Resource Status Tracking, the system will incorporate real-time updates that show appliance availability and exact completion timers. This will be powered by efficient client–server communication, with flexibility to expand into WebSockets or similar technologies as the system scales. Finally, the One-Tick Completion System will introduce a minimal interaction design that allows users to mark tasks complete with a single action. Data will be stored locally by default, with optional syncing for users who choose to enable it, ensuring privacy and control.

### Core User Workflow

**User Goal:** Coordinate laundry machine usage among multiple family members

**Steps:**
User opens app to check washing machine status → App shows "Available" with green indicator and no current reservations

    User taps "Start Laundry" → App prompts for duration selection (30min, 45min, 60min) and load size

    User selects options and confirms → App updates status to "In Use - Done at 2:15 PM" with live countdown timer

    Other family members open app → See the timer and know exactly when machine will be available

    When timer completes → App automatically sends SMS to next person in queue and notifies original user

    User completes task → Taps single checkmark to mark as done, status returns to available

**Success:** No arguments about laundry timing, everyone knows exactly when machines will be available, tasks completed without nagging
**Failure:** Manual coordination needed, missed notifications, double-booked appliances, continued family conflicts about resource usage

!!!# Structure of draft, interviews and summation suggested by ChatGPT, Deepseek, Gemini adapted by me.
