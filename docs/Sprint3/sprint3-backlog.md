# Sprint 3 Backlog — Team WKD Inc

**Sprint Duration:** November 4 – November 18, 2024  
**Sprint Goal:** Implement user workflows, admin functionality, and code cleanup for production-ready application

---

## Team Capacity

| Team Member | Available Hours | Assigned Hours | Remaining Hours |
|------------|----------------|----------------|-----------------|
| Logan      | 18h            | 10h            | 8h              |
| Finian     | 18h            | 10h            | 8h              |
| Devon      | 18h            | 6h             | 12h             |
| Hatun      | 18h            | 6h             | 12h             |
| Anas       | 18h            | 8h             | 10h             |
| Jack       | 18h            | 8h             | 10h             |
| **Total**  | **108h**       | **48h**        | **60h**         |

---

## User Stories & Tasks

---

### **User Story 1**
**As a household owner, I want to invite members to join my household.**

**Priority:** Critical   
**Owner:** Finian  
**Status:** Not Started

**Acceptance Criteria:**
- Owner can generate invite links
- Email invitations are sent
- Users can accept/decline invites
- Accepted users join household with correct role
- Owner can manage invite status
- Owner can revoke pending invites

**Tasks:**
| Task | Owner | Est. Time | Notes |
|------|-------|-----------|-------|
| Invite Link Generation | Finian | 3h | Time-limited token links |
| Email Invitation System | Finian | 3h | Use SendGrid/Mailgun |
| Invitation Acceptance Flow | Finian | 2h | Validate + join household |
| Invitation Management UI | Finian | 2h | Admin page section |

---

### **User Story 2**
**As a returning user, I want to manage my profile and preferences.**

**Priority:** High  
**Story Points:** 6  
**Owner:** Devon (Lead), Hatun (Support)  
**Status:** Not Started

**Acceptance Criteria:**
- User can open profile page
- User can update display name, avatar, contact info
- Notification settings are adjustable
- Household memberships visible
- Changes persist and confirm to user

**Tasks:**
| Task | Owner | Est. Time | Notes |
|------|-------|-----------|-------|
| Profile Page UI | Devon | 2h | Edit form UI |
| Profile Update Endpoints | Hatun | 2h | API routes |
| Preferences System | Devon | 2h | Notification toggles |
| Profile Navigation Link | Hatun | 1h | Dashboard→Profile routing |

---

### **User Story 3**
**As a system admin, I want to manage all users and view system statistics.**

**Priority:** High  
**Story Points:** 9  
**Owner:** Logan  
**Status:** Not Started

**Acceptance Criteria:**
- Admin panel accessible only via `sysAdmin: true`
- Can view/manage users
- Can ban/unban accounts
- View stats (DAU, total users, etc.)
- Log admin actions

**Tasks:**
| Task | Owner | Est. Time | Notes |
|------|-------|-----------|-------|
| Database Schema Update | Logan | 2h | Add sysAdmin flag |
| Admin Authentication Middleware | Logan | 2h | Protect admin routes |
| Admin Dashboard UI | Logan | 3h | Users table + stats |
| User Management Functions | Logan | 2h | Ban/unban actions |
| Usage Analytics | Logan | 2h | Aggregation queries |

---

### **User Story 4**
**As a household owner, I want admin controls for my household.**

**Priority:** High  
**Story Points:** 7  
**Owner:** Finian  
**Status:** Not Started

**Acceptance Criteria:**
- Household owner can manage members + ownership transfer
- Household appliance management interface
- Activity logs viewable
- Only owners access admin page

**Tasks:**
| Task | Owner | Est. Time | Notes |
|------|-------|-----------|-------|
| Ownership Logic | Finian | 2h | Track and verify owner |
| Household Admin UI | Finian | 2h | Settings page |
| Member Management | Finian | 2h | Remove + transfer |
| Navigation Integration | Finian | 2h | UI permissions |

---

### **User Story 5**
**As a developer, I want a clean, well-organized codebase.**

**Priority:** Critical  
**Story Points:** 8  
**Owner:** Anas (Lead), Jack (Support)  
**Status:** Not Started

**Acceptance Criteria:**
- No stray console.logs
- Remove dead code
- Standardized formatting
- Documentation + comments on complex logic
- No duplicate logic
- Routes organized consistently

**Tasks:**
| Task | Owner | Est. Time | Notes |
|------|-------|-----------|-------|
| Code Linting & Formatting | Anas | 2h | Establish style guide |
| Remove Debug Code | Jack | 2h | Replace logs with logger |
| Refactor Duplicate Code | Anas | 2h | Consolidate shared logic |
| Documentation Pass | Jack | 2h | Comments + README |
| Route Organization | Anas | 2h | Standardize structure |

---

## Sprint Schedule

| Dates | Focus |
|-------|-------|
| Nov 7–8 | Code cleanup & refactor |
| Nov 9–11 | Profile management + household admin |
| Nov 12–13 | System admin panel |
| Nov 18 | Final testing + demo prep |

---

## Definition of Done
A story is **Done** when:
- All tasks completed
- Code review approved by another dev
- Acceptance criteria verified
- Feature works end-to-end
- Code documented
- No console warnings/errors in production build

---

## Risks & Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Email service complexity | High | Medium | Use SendGrid; test early |
| Schema changes break logic | High | Medium | Add migrations + backups |
| Permission/security issues | High | High | Middleware reviews + pair programming |
| Code cleanup introduces bugs | Medium | Medium | Incremental cleanup + testing |
| Workflow onboarding confusion | Medium | Low | Clear UI, onboarding screens |

---

## Daily Standup
**Time:** 8:00pm daily  
**Format:** Voice call or Teams Chat  
Report:
1. What I completed yesterday  
2. What I’m working on today  
3. Blockers / needs

---

## User Personas (Quick Reference)
- **New User:** Signup → Onboarding → Create Household → Dashboard  
- **Invited User:** Email Link → Login → Accept Invite → Dashboard  
- **Returning User:** Login → Profile → Adjust Settings → Dashboard  
- **System Admin:** Dashboard → Admin Panel → User/Stats Management  
- **Household Owner:** Dashboard → Household Settings → Manage Members & Appliances

---
