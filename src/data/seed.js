// Seed data loaded the first time the app runs (or after "Reset demo data").
// Dates are generated relative to today so the demo always has upcoming and overdue work.

// Generate deadlines relative to the local demo date.
const daysFromToday = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export const SEED_USERS = [
  { id: 'a1', name: 'Dr. Anita Sharma', email: 'anita.sharma@uni.edu', role: 'admin' },
  { id: 'a2', name: 'Prof. Rahul Verma', email: 'rahul.verma@uni.edu', role: 'admin' },
  { id: 's1', name: 'Aarav Patel', email: 'aarav@student.edu', role: 'student' },
  { id: 's2', name: 'Diya Reddy', email: 'diya@student.edu', role: 'student' },
  { id: 's3', name: 'Kabir Singh', email: 'kabir@student.edu', role: 'student' },
  { id: 's4', name: 'Meera Nair', email: 'meera@student.edu', role: 'student' },
  { id: 's5', name: 'Rohan Gupta', email: 'rohan@student.edu', role: 'student' },
]

// Include both class-wide and selected work to demonstrate visibility.
export const buildSeedAssignments = () => [
  {
    id: 'as1',
    title: 'React Fundamentals Quiz',
    description: 'Answer the 20 questions on components, props and state. Upload your answers as a PDF.',
    dueDate: daysFromToday(5),
    driveLink: 'https://drive.google.com/drive/folders/react-fundamentals',
    createdBy: 'a1',
    assignedTo: 'all',
    createdAt: daysFromToday(-7),
  },
  {
    id: 'as2',
    title: 'Responsive Landing Page',
    description: 'Build a responsive landing page with Tailwind CSS. Share the repository link in the Drive folder.',
    dueDate: daysFromToday(10),
    driveLink: 'https://drive.google.com/drive/folders/landing-page',
    createdBy: 'a1',
    assignedTo: ['s1', 's2', 's3'],
    createdAt: daysFromToday(-3),
  },
  {
    id: 'as3',
    title: 'Database Normalisation Worksheet',
    description: 'Normalise the given schema up to 3NF and explain each step.',
    dueDate: daysFromToday(-2),
    driveLink: 'https://drive.google.com/drive/folders/db-normalisation',
    createdBy: 'a2',
    assignedTo: 'all',
    createdAt: daysFromToday(-14),
  },
  {
    id: 'as4',
    title: 'Algorithms Problem Set 3',
    description: 'Solve problems 1–6 on dynamic programming. Include time complexity for each solution.',
    dueDate: daysFromToday(3),
    driveLink: 'https://drive.google.com/drive/folders/algorithms-ps3',
    createdBy: 'a2',
    assignedTo: ['s3', 's4', 's5'],
    createdAt: daysFromToday(-5),
  },
  {
    id: 'as5',
    title: 'UI/UX Case Study',
    description: 'Pick an app you use daily and write a 2-page usability critique with suggested fixes.',
    dueDate: daysFromToday(14),
    driveLink: 'https://drive.google.com/drive/folders/ux-case-study',
    createdBy: 'a1',
    assignedTo: 'all',
    createdAt: daysFromToday(-1),
  },
]

// submissions[assignmentId][studentId] = ISO timestamp of submission
export const buildSeedSubmissions = () => ({
  as1: { s1: new Date().toISOString(), s4: new Date().toISOString() },
  as3: { s1: new Date().toISOString(), s2: new Date().toISOString(), s3: new Date().toISOString() },
  as4: { s5: new Date().toISOString() },
})
