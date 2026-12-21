# Assignment & Review Dashboard

A React and Tailwind CSS take-home for Joineazy Frontend Intern Round 1. Professors assign work and review completion. Students open the linked Drive folder and confirm when they have submitted.

[Live dashboard](https://joineazy-assignment-dashboard-pi.vercel.app) · [Existing demo recording](https://joineazy-assignment-dashboard-pi.vercel.app/demo-video.mp4) · [Recording script](docs/DEMO_VIDEO_SCRIPT.md)

**Updated demo video** — [Watch the current captioned walkthrough](https://joineazy-assignment-dashboard-pi.vercel.app/dashboard-demo.mp4)

![Student progress and assignments](docs/screenshots/student.png)

## Run locally

Use Node.js 22.12+ and npm.

```bash
git clone https://github.com/thisisraviteja1/joineazy-assignment-dashboard.git
cd joineazy-assignment-dashboard
npm install
npm run dev
```

Open the URL Vite prints, normally http://localhost:5173. No backend, API key or environment file is required.

- `npm test` runs the Vitest suite.
- `npm run lint` checks the source with Oxlint.
- `npm run build` generates the production app in `dist/`.
- `npm run preview` serves that build locally.

## Demo logins

Choose Student or Professor, then click a name. No password is required. Use **Switch user** to return to the chooser. **Reset demo data** on that screen replaces local edits and submissions with fresh examples.

| Role | Account | Email |
| --- | --- | --- |
| Admin / Professor | Dr. Anita Sharma | anita.sharma@uni.edu |
| Admin / Professor | Prof. Rahul Verma | rahul.verma@uni.edu |
| Student | Aarav Patel | aarav@student.edu |
| Student | Diya Reddy | diya@student.edu |
| Student | Kabir Singh | kabir@student.edu |
| Student | Meera Nair | meera@student.edu |
| Student | Rohan Gupta | rohan@student.edu |

## Features

- Students see assigned work, deadlines, Drive links, status badges and overall progress. **Submit → Confirm submission** records a timestamp. Cancel leaves progress unchanged.
- Professors create, edit and delete their own assignments, targeting everyone or selected students. Each roster shows Submitted or Pending and the percentage of recipients who submitted.
- Both dashboards support search, status filtering, deadline sorting, responsive layouts and a saved light or dark theme. Late, unsubmitted work appears red.
- A skeleton appears during loading. Empty lists and unmatched searches have separate messages. Invalid saved records restore the examples with a warning. Storage access failures offer retry and reset.
- Seeded Drive links are illustrative. Enter a shared folder URL when creating real examples. Uploads happen outside the dashboard. The app records confirmation only.

| Confirmation | Professor view | Mobile |
| --- | --- | --- |
| ![Confirm](docs/screenshots/confirm.png) | ![Roster](docs/screenshots/admin-dark.png) | ![Mobile dashboard](docs/screenshots/mobile.png) |

## How it works

- `src/App.jsx` selects a view using the session and loading state.
- `src/context/AppContext.jsx` holds users, assignments and timestamps in one React state object. The dashboards derive counts from the full assigned list before applying filters.
- `src/components/StudentDashboard.jsx`, `AdminDashboard.jsx` and `AssignmentForm.jsx` handle student activity, review and validation.
- `src/data/seed.js` generates dates relative to the day the demo starts. `src/utils/storage.js` validates and persists the snapshot under `jz-dashboard-v1`.
- `src/utils/assignments.js` and `dates.js` calculate visibility, status, sorting and deadlines.

Role filtering is a UI simulation. Data stays in one browser profile on one origin. Use the same tab to demonstrate a student submission and its effect on the professor's roster. Clearing site data removes local changes.
