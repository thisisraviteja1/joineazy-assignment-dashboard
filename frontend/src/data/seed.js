export const courses = ['Web Engineering', 'Database Systems', 'Interaction Design']
export const SEED_USERS = [
  'Dr. Meera Rao',
  'Prof. Arun Das',
  'Asha Patel',
  'Kabir Shah',
  'Riya Sen',
  'Dev Rao',
  'Maya Das',
  'Neel Jain',
].map((name, i) => ({
  name,
  id: String(i),
  email: ['meera', 'arun', 'asha', 'kabir', 'riya', 'dev', 'maya', 'neel'][i] + '@demo.test',
  role: i < 2 ? 'admin' : 'student',
  password: 'Course26',
}))
export const groups = [
  { id: 'orbit', name: 'Orbit', course: 0, members: ['2', '3'] },
  { id: 'nova', name: 'Nova', course: 0, members: ['5', '6', '7'] },
]
const due = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return (
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-') +
    'T18:00'
  )
}
export const buildSeedAssignments = () =>
  [
    ['Portfolio audit', 'Review keyboard navigation and document three improvements.'],
    ['Component library', 'Build a shared set of accessible form controls and upload the source.'],
    ['Query plans', 'Compare two indexes using the same query.'],
    ['Library schema', 'Model loans, renewals and reservations in an ER diagram.'],
    ['Contrast review', 'Check the colour contrast of your prototype.'],
    ['Usability study', 'Summarise observations from three interviews.'],
    ['Semantic HTML', 'Mark up a news article using landmarks.'],
  ].map(([title, description], i) => {
    const course = i === 6 ? 0 : Math.floor(i / 2)
    return {
      id: 'a' + i,
      title,
      description,
      course,
      group: !!(i % 2),
      assignedTo: 'all',
      createdBy: course === 2 ? '1' : '0',
      createdAt: due(-8),
      dueDate: due(i === 6 ? -2 : i + 2),
      driveLink: 'https://onedrive.live.com/',
    }
  })
export const buildSeedSubmissions = () => {
  const t = new Date().toISOString()
  return { a0: { 3: t, 5: t }, a1: { nova: t }, a2: { 2: t }, a6: { 3: t } }
}
