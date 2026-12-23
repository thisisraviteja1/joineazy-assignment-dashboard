# Joineazy · Course assignments

[Open the dashboard](https://joineazy-assignment-dashboard-pi.vercel.app) · Round 2 by Pole Raviteja

## Demo logins

All people, courses and records are sample data. Choose a card and press **Log in**, or enter the email and shared practice password `Course26`.

| Role | Name | Email |
| --- | --- | --- |
| Professor | Meera Rao | meera@demo.test |
| Group leader | Asha Patel | asha@demo.test |
| Member | Kabir Shah | kabir@demo.test |
| No group | Riya Sen | riya@demo.test |

In Web Engineering, search for **Component library** as Asha. Confirm submission, log out and sign in as Kabir in the same tab. The same timestamp appears. As Meera, open **Track submissions** to see Orbit and Nova. As Riya, join Orbit or create another group. Start a fresh private session to repeat with clean data.

## Setup

Use Node 24 LTS with npm. From the repository root run

```sh
cd frontend
npm ci
npm run dev
```

Open the local address Vite prints. Run `npm test` for Vitest, `npm run lint` for Oxlint and `npm run build` for production. Deploy the frontend directory as Vite with output directory dist.

## Design choices

Course cards show completion before students open the deadline queue. Text labels accompany colours for pending, overdue and submitted work. The accessible modal supports Escape and focus trapping. Individual work targets everyone or a selection. Group work uses one record per course team so the leader and members see the same acknowledgement. The professor denominator counts existing groups, excluding ungrouped students.

```text
App
  AppProvider → localStorage adapter → sample data
  Header → theme and logout
  LoginPage → login and registration
  Courses → course list and filtered assignments
    Teams → membership
    AssignmentForm → professor editing
    FilterBar / ProgressBar / Modal / Toast
```

## Screenshots

![Course overview](docs/screenshots/courses.png)
![Professor tracking](docs/screenshots/tracking.png)
![Member after leader acknowledgement](docs/screenshots/member.png)
<img src="docs/screenshots/mobile2.png" width="320" alt="Mobile assignment list">

## Known limitations

- This is a browser-only mock. Practice passwords and an unsigned session are stored locally. Never enter real credentials. Use one tab, since simultaneous tabs can overwrite changes.
- Students share three courses. New professors get all three with their own assignments. Seed professors split the teaching load. Membership is fixed after joining and includes earlier team acknowledgements.
- Seed links open OneDrive home. Professors can supply folder URLs. Uploads are external and confirmation is self-reported. Deadlines use local time and accept late acknowledgements.
- Assignment type is fixed after creation to preserve tracking. The new storage key leaves Round 1 data separate.
