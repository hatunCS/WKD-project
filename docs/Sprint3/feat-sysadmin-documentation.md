# Documentation: `feat-sysadmin` Branch

This document outlines the new features, bug fixes, and file changes introduced in the `feat-sysadmin` branch.
Features thought of by me, refined with gemini, and finalized by me

## 1. Feature Overview

This feature introduces a comprehensive suite of tools for system administrators, accessible via a central dashboard at `/sysadmin`. It provides capabilities for user and household management, data export, action auditing, and user impersonation for debugging purposes. This addresses the need for administrative oversight and control over the application's data and users.

### Key Features & Bug Fixes

- **SysAdmin Dashboard**: A central hub for all administrative tools.
- **Five Core Admin Tools**:
  1.  **User Management**: View, ban, and unban users. User IDs are now displayed to facilitate impersonation.
  2.  **Household Management**: View all households and their details.
  3.  **Audit Log**: All administrative actions (bans, impersonations) are logged and viewable.
  4.  **Data Export**: Export user and household data to CSV files.
  5.  **User Impersonation**: Log in as any user to troubleshoot issues from their perspective.
- **Critical Bug Fixes**: Addressed several underlying bugs related to session handling, authentication middleware, and template rendering to ensure the stability and security of the new features.

---

## 2. New Files Created in This Branch

These files were created from scratch to build the sysadmin functionality.

### `views/sysadmin-user-management.ejs`

- **Purpose**: Renders the "User Management" page. It contains a table that is dynamically populated with a list of all users, their status (Active/Banned), and their unique User ID. It includes client-side JavaScript to handle banning/unbanning users via API calls.

### `models/schemas/AdminAuditLog.js`

- **Purpose**: Defines the Mongoose schema for logging administrative actions. This schema captures details such as the administrator who performed the action, the type of action (e.g., 'ban', 'impersonate'), the target user or household, and the timestamp of the action. This model is crucial for maintaining an immutable record of all sensitive system administration operations.
- **Key Fields**: `adminId`, `actionType`, `targetUser` (reference to User model), `targetHousehold` (reference to Household model), `description`, `timestamp`.

### `public/css/sysadmin-tables.css`

- **Purpose**: Provides shared CSS styling for tables used across all new sysadmin pages to ensure a consistent and readable layout.

### `views/sysadmin-household-management.ejs`

- **Purpose**: Renders the "Household Management" page. It displays a table of all households, including the owner and member count, with a link to a detailed view for each.

### `views/sysadmin-export.ejs`

- **Purpose**: Renders the "Export Data" page. It provides a simple interface with buttons that link directly to API endpoints for downloading user and household data as CSV files.

### `views/sysadmin-impersonation.ejs`

- **Purpose**: Renders the "User Impersonation" page. It provides a form for an admin to start impersonating a user by entering their ID. It also includes a prominent "Revert to Admin" button if impersonation is active.

### `middleware/sysadmin-auth.js`

- **Change**: The core authorization check was updated from `req.session.user` to `req.user`.
- **Reason**: To correctly identify authenticated admin users based on the user object populated by Passport.js, fixing a bug that prevented admins from accessing the panel.
- **Change**: The error response for non-admins now renders the `403.ejs` template with necessary variables (`title`, `currentPage`, `user`).
- **Reason**: To fix a `title is not defined` error and show a proper "Access Denied" page instead of a generic 404.

### `routes/sysadmin-dashboard.js`

- **Change**: Added `title` and `currentPage` variables to the `res.render('sysadmin-dashboard', ...)` call.
- **Reason**: To prevent `title is not defined` errors in the header partial when rendering the dashboard.

### `views/sysadmin-dashboard.ejs`

- **Change**: Added a new "Admin Tools" card with a list of navigation links to the new management pages.
- **Reason**: To provide a central navigation point for administrators to access the new tools.

### `routes/sysadmin-users.js`

- **Change**: Added a new route `GET /users` to render the `sysadmin-user-management.ejs` page.
- **Reason**: To create the user-facing page for the User Management tool.
- **Change**: Corrected the audit log creation to save the admin's ID from `req.user._id` instead of the undefined `req.session.user._id`.
- **Reason**: To prevent a crash and ensure administrative actions are correctly logged.

### `routes/sysadmin-households.js`

- **Change**: Added a new route `GET /households` to render the `sysadmin-household-management.ejs` list page.
- **Reason**: To create the user-facing page for the Household Management tool.
- **Change**: The existing `GET /households/:id` detail page route was updated to pass the required `title`, `currentPage`, and `user` variables.
- **Reason**: To prevent rendering errors on the household detail page.

### `routes/sysadmin-audit.js`

- **Change**: The route path was changed from `GET /audit-log` to `GET /audit`.
- **Reason**: To match the link on the main sysadmin dashboard and create a consistent URL scheme.
- **Change**: The route was updated to pass the required `title`, `currentPage`, and `user` variables to the template.
- **Reason**: To prevent rendering errors on the audit log page.

### `routes/sysadmin-impersonation.js`

- **Change**: The entire file was rewritten to use a more robust and secure impersonation logic based on Passport.js's `req.login()` function. The API endpoint was changed from a GET request to a POST request.
- **Reason**: The original logic was flawed and did not handle sessions correctly, causing errors. The new implementation is secure and functional.
- **Change**: A new route `GET /impersonation` was added to render the `sysadmin-impersonation.ejs` page.
- **Reason**: To create the user-facing page for the User Impersonation tool.

### `views/sysadmin-impersonation.ejs`

- **Change**: The client-side `fetch` call was updated to use `POST /sysadmin/impersonate` and send the `userId` in the request body.
- **Reason**: To align the client-side code with the new, corrected server-side API endpoint, fixing a JSON parsing error.

### `views/sysadmin-user-management.ejs`

- **Change**: Added a "User ID" column to the users table.
- **Reason**: To make the User ID visible and easily accessible for use with the impersonation tool, as requested.

---

## 3. Modifications to Existing Files from `main`

These files existed on the `main` branch and were modified to implement the new features and fix bugs.

### `config/passport.js`

- **Change**: Added `await user.updateLastLogin();` to the Google authentication callback for existing users.
- **Reason**: To fix a bug where the `loginCount` was not being incremented after a user's first login.
