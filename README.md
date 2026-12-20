# Assignment & Review Dashboard

A responsive dashboard for a student-assignment system with two roles: **Student** and **Admin (Professor)**.
Built with **React + Tailwind CSS** as the Joineazy Frontend Intern assignment (Task 1).

- **Live demo:** https://joineazy-assignment-dashboard-pi.vercel.app
- **Demo video:** [Watch the demo (2:53, with voice-over and captions)](https://github.com/thisisraviteja1/joineazy-assignment-dashboard/blob/main/docs/demo-video.mp4)

![Student view](docs/screenshots/student.png)

## Features

### Login and roles
- Mock login: choose one of the seeded users (2 professors, 5 students). No real authentication.
- The session is remembered across refreshes. Use **Switch user** to change accounts.
- Each user sees only their own data.

### Student view
- A list of assigned work with title, description, due date, status and Drive link.
- **Two-step submission:** "Yes, I have submitted" → final confirmation → status changes to **Submitted**.
- An overall progress indicator (e.g. "3 of 5 submitted") plus pending and overdue counts.

### Professor view
- Create, edit and delete assignments, each with a Drive link for external submission.
- Assign work to **all students** or to **selected students**.
- For each assignment: per-student status (submitted / not submitted with timestamp) and a class-completion progress bar.
- Professors see only the assignments they created.

### General
- Fully responsive (mobile → desktop). Modals open as bottom sheets on small screens.
- Data persists in `localStorage` and survives a page refresh.
- Loading skeletons, empty states, an error state with retry or reset, and form validation messages.

### Bonus
- Search, status filter and sorting on both dashboards
- Overdue highlighting
- Dark mode, saved between visits
- Small animations (modal pop-in, progress transitions, toasts)
- Accessibility: labelled controls, focus-trapped dialogs, Escape to close, visible focus rings, ARIA progress bars
- Unit tests with Vitest

| Final confirmation | Professor (dark mode) | Mobile |
| --- | --- | --- |
| ![](docs/screenshots/confirm.png) | ![](docs/screenshots/admin-dark.png) | ![](docs/screenshots/mobile.png) |

## Setup

Requires Node.js 18+.

```bash
git clone https://github.com/thisisraviteja1/joineazy-assignment-dashboard.git
cd joineazy-assignment-dashboard
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

```bash
npm run build      # production build into dist/
npm run preview    # serve the production build
npm test           # run unit tests
npm run lint       # oxlint
npm run format     # prettier
```

**Deploying to Vercel:** import the repo. Vercel detects Vite automatically (build: `npm run build`, output: `dist`).

**Demo accounts:** professors Dr. Anita Sharma and Prof. Rahul Verma; students Aarav, Diya, Kabir, Meera and Rohan.
Use **Reset demo data** on the login screen to restore the seed data.

## Folder structure

```
src/
├── App.jsx                     # Chooses login / student / admin view from session state
├── main.jsx
├── index.css                   # Tailwind layers + small component classes (btn, card, input)
├── context/
│   └── AppContext.jsx          # Global state: session, data, actions, persistence
├── services/
│   └── mockApi.js              # localStorage "API" with simulated latency
├── data/
│   └── seed.js                 # Seed users, assignments, submissions
├── hooks/
│   └── useTheme.js             # Dark-mode toggle persisted to localStorage
├── utils/
│   ├── assignments.js          # Targeting, status and filter/sort logic (pure functions)
│   ├── dates.js                # Due-date helpers
│   └── __tests__/              # Vitest unit tests
└── components/
    ├── layout/Header.jsx
    ├── auth/LoginPage.jsx
    ├── student/
    │   ├── StudentDashboard.jsx
    │   ├── StudentAssignmentCard.jsx
    │   └── SubmitConfirmation.jsx   # Two-step confirmation flow
    ├── admin/
    │   ├── AdminDashboard.jsx
    │   ├── AdminAssignmentCard.jsx  # Class progress + per-student table
    │   └── AssignmentFormModal.jsx  # Create/edit form with validation and targeting
    └── common/                      # Modal, ConfirmDialog, ProgressBar, StatusBadge, FilterBar,
                                     # StatCard, EmptyState, LoadingState, ErrorState, Toast
```

## Component architecture

```
App
└── AppProvider (context)
    ├── Header
    └── AppContent
        ├── LoadingState / ErrorState
        ├── LoginPage
        ├── StudentDashboard
        │   ├── ProgressBar, StatCard, FilterBar
        │   ├── StudentAssignmentCard ×n
        │   └── SubmitConfirmation → ConfirmDialog → Modal
        └── AdminDashboard
            ├── StatCard, FilterBar
            ├── AdminAssignmentCard ×n → ProgressBar, StatusBadge
            ├── AssignmentFormModal → Modal
            └── ConfirmDialog (delete)
```

- **`AppContext`** owns all data and exposes actions: `login`, `logout`, `createAssignment`, `updateAssignment`,
  `deleteAssignment`, `markSubmitted` and `resetDemoData`. Components never touch `localStorage` directly.
- **Dashboards** are container components. They pick the current user's slice of data, derive stats and
  filtered lists, and manage UI state such as which modal is open.
- **Cards and common components** are presentational. They receive data and callbacks through props.
- **Business rules** (who an assignment targets, a student's status, filtering and sorting) are pure functions in
  `utils/`, so they are easy to unit-test and shared by both roles.

## Data model

```js
users:       [{ id, name, email, role: 'student' | 'admin' }]
assignments: [{ id, title, description, dueDate: 'YYYY-MM-DD', driveLink,
                createdBy: adminId, assignedTo: 'all' | [studentId], createdAt }]
submissions: { [assignmentId]: { [studentId]: submittedAtISO } }
```

## Key design decisions

- **Context instead of a state library.** The app has one small, shared data store, so React Context with
  `useState` is enough and has no extra dependencies.
- **A mock API layer.** `services/mockApi.js` wraps `localStorage` with async functions and a short delay. This makes
  loading and error states real, and the layer can be swapped for a real backend without touching components.
- **`assignedTo: 'all'` is stored as a flag, not a list of ids.** Students added later still receive "all students"
  assignments, and the data stays small.
- **Submissions are a map, not a field on the assignment.** Looking up "did student X submit Y?" is O(1), and
  deleting an assignment also deletes its submissions.
- **Status is derived, not stored.** Pending / overdue / submitted is calculated from the due date and the
  submission map, so it can't go stale.
- **Ownership is enforced in the actions,** not only hidden in the UI: edit and delete only apply to the professor's
  own assignments.
- **Seed dates are relative to today,** so the demo always has upcoming and overdue work.
- **Two-step confirmation is its own component** (`SubmitConfirmation`) with a small step state machine, reusing the
  generic `ConfirmDialog` and `Modal`.
