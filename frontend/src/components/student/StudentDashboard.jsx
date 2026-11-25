import React from 'react'
import {
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  Download,
  FileText,
  MessageSquareText
} from 'lucide-react'

const shortcuts = [
  { view: 'Attendance', title: 'Attendance', description: 'Mark your attendance for active sessions.', icon: CalendarClock },
  { view: 'Internships', title: 'Internships', description: 'Manage your internship records and PPO details.', icon: BriefcaseBusiness },
  { view: 'Opportunities', title: 'Placement Drives', description: 'View and apply for eligible placement drives.', icon: BriefcaseBusiness },
  { view: 'Mock Interviews', title: 'Mock Interviews', description: 'Check your mock interview results and feedback.', icon: MessageSquareText }
]

export default function StudentDashboard({ user, profile, onNavigate }) {
  const isApproved = Boolean(profile?.isAcademicVerified ?? user?.isAcademicVerified)

  const downloadResumeFormat = () => {
    const template = [
      `${user?.name || 'Your Name'}`,
      `${user?.email || 'email@example.com'} | Phone | LinkedIn | Portfolio`,
      '',
      'EDUCATION',
      'Degree, Institution — Graduation Year',
      'CGPA: ',
      '',
      'EXPERIENCE',
      'Role, Company — Dates',
      '• Describe your impact and relevant achievements.',
      '',
      'PROJECTS',
      'Project Name — Technologies',
      '• Describe the problem, your contribution, and outcome.',
      '',
      'SKILLS',
      'Languages | Frameworks | Tools',
      '',
      'CERTIFICATIONS',
      'Certification — Issuer, Year'
    ].join('\n')
    const file = new Blob([template], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'CampusConnect-Resume-Format.txt'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="portal-page dashboard-page">
      <div className="dashboard-welcome">
        <h1>Student Dashboard</h1>
        <p>Manage your placement activities and profile.</p>
      </div>

      <article className={`caf-status-card ${isApproved ? 'approved' : 'pending'}`}>
        <div className="caf-status-heading">
          <h2>{isApproved ? 'CAF Form Approved' : 'Complete Your Student Profile'}</h2>
          <span className={isApproved ? 'caf-approved-pill' : 'caf-pending-pill'}>
            {isApproved ? <><CheckCircle2 size={14} /> Approved</> : 'Action needed'}
          </span>
        </div>
        <p>{isApproved
          ? 'Congratulations! Your academic profile has been approved. You now have access to placement features.'
          : 'Complete your student profile and submit your academic details for placement-cell verification.'}</p>
        <div className="caf-actions">
          <button className="portal-secondary" onClick={downloadResumeFormat}><Download size={16} /> Download Resume Format</button>
          {!isApproved && <button className="portal-primary" onClick={() => onNavigate('My Profile')}><FileText size={16} /> Complete Profile</button>}
        </div>
      </article>

      <div className="dashboard-shortcut-grid">
        {shortcuts.map(({ view, title, description, icon: Icon }) => (
          <article className="dashboard-shortcut-card" key={view}>
            <div className="dashboard-shortcut-title"><h2>{title}</h2><Icon size={21} /></div>
            <p>{description}</p>
            <button className="portal-secondary shortcut-action" onClick={() => onNavigate(view)}>Access</button>
          </article>
        ))}
      </div>
    </section>
  )
}
