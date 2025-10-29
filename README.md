# [Kanban Planner]

## Team Information

- **Team Name:** [WKD Inc]
- **Team Members:** 6
  - [Hatun Mullins] - [HatunCS]
  - [Logan Caraballo] - [JunyiiBlvd]
  - [Devon Gay] - [DevonG8]
  - [Finian McEnerney] - [mcenerney]
  - [Jack Mulcunry] - [JackMulcunry]
  - [Anas Albezreh] - [anos203]

## Project Overview

[Provide a brief description of your proposed web application - what it does, who it's for, and what problem it solves]

## Repository Structure

### IMPORTANT FORMATTING NOTICE! 
### File names are: kebab-cased 
### Variables and Properties are: camelCased

```
CSC330-TEAM-WKDINC/
├── docs/                   # Design & documentation files
|   ├── meeting-notes/
│   ├── design-brief.md
│   ├── srs.md
│   ├── user-interviews/    # Add notes for each individual interview here.
│   ├── wireframes/
│   └── diagrams/
├── src/                    # Source code (development phase)
|   ├── config/
|   ├── middleware/
|   ├── models/
|   |   └── User.js
|   ├── public/
|   |   ├── css/
|   |   |    ├── style.css
|   |   |    └── tasks.css
|   |   └── main.js
|   ├── routes/
|   |   ├── tasks.js
|   |   └── household.js
|   ├── utils/
|   ├── views/
|   |   ├── partials/
|   |   |    ├── footer.ejs
|   |   |    └── header.ejs
|   |   ├── 404.ejs
|   |   └── tasks.ejs
|   ├── app.js
|   ├── nodemon.json
|   ├── package-lock.json
|   └── package.json/
├── .gitignore
└── README.md
```

## Design Phase Documentation

### 📋 Design Brief -- We are here --

_Location: `/docs/design-brief.md`_

### 👥 User Research

_Location: `/docs/user-interviews/`_

### 📝 Software Requirements Specification (SRS)

_Location: `/docs/srs-final.md`_

- Naming convention: ldap-user1-[anything you want to add].md - e.g: ncainn3-user1-student.md

### 🎨 Design Assets

_Location: `/docs/wireframes/` and `/docs/diagrams/`_

## Technology Stack

- **Backend:** Node.js with Express.js
- **Frontend:** EJS Templates, HTML5, CSS3, JavaScript
- **Database:** MongoDB
- **Authentication:** SSO with Google (OAuth 2.0)
- **Deployment:** Google Cloud Platform

## Key Features (Planned)

- [ ] Visual Taskboard (To Do, In Progress, Complete, etc)
- [ ] Resource Status Tracking
- [ ] One-tick Completion System (Ultra Simple)
- [ ] User Authentication (Google SSO)
- [ ] CRUD Operations for [main entity]
- [ ] Responsive Design

## Getting Started

_This section will continue to be updated as you make progress on your project_

### 1. Clone Repository

```bash
git clone [https://github.com/SCSU-CS/csc330-team-WKDinc]
cd [project-directory]
```

### 2. Create Documentation Structure

```bash
mkdir docs
mkdir docs/user-interviews
mkdir docs/wireframes
mkdir docs/diagrams
mkdir docs/meeting-notes
```
