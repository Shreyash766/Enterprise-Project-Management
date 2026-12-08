# Orbit — Enterprise Project Management Dashboard

A responsive, vanilla HTML/CSS/JavaScript project management frontend inspired by modern enterprise SaaS products.

## Run locally

**Option 1 — easiest**
1. Extract the ZIP.
2. Open `index.html` in Chrome, Edge, or Firefox.

**Option 2 — VS Code Live Server**
1. Open the extracted folder in VS Code.
2. Install the Live Server extension.
3. Right-click `index.html` → **Open with Live Server**.

No npm install, build step, backend, or API key is required.

## Features

- Overview dashboard with KPI cards, project progress, activity feed, task chart, and workload chart.
- Admin / Manager / Employee view selector (role switching is currently a frontend demo).
- Projects: create, search, filter, sort, and view progress.
- Tasks: create, search, filter, update status, and delete.
- Kanban board with native drag-and-drop between To do, In progress, In review, and Done.
- Team directory: search, invite/add members, and remove members.
- Analytics with performance and task-distribution visualizations.
- Notification center with mark-all-as-read.
- Light / dark theme and preference persistence.
- CSV project report export.
- Responsive layout for desktop, tablet, and mobile.
- LocalStorage persistence for projects, tasks, team members, notifications, and theme.

## Project structure

```text
enterprise-project-management-dashboard/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Important implementation notes

This is a **frontend-only prototype**. Data is stored in the browser's LocalStorage and is not shared across users or devices. The role selector demonstrates role-specific view selection but does not implement authentication or enforce authorization. For production use, connect a backend API and database, implement authentication, validate permissions on the server, and replace demo data with real records.

## Suggested next improvements

1. Add real role-based navigation and permissions.
2. Add project detail pages, milestones, and timeline / Gantt views.
3. Add team assignment and workload editing.
4. Add persistent notification rules.
5. Connect a backend such as Node.js + Express with PostgreSQL.
6. Add automated accessibility and responsive testing.
