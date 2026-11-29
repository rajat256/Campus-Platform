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
    const template = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Resume Format</title>
  <style>
    @page { size: A4; margin: 14mm 14mm 12mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 10pt; line-height: 1.14; margin: 0; }
    .header { text-align: center; margin-bottom: 7px; }
    .name { font-size: 23pt; line-height: 1; font-weight: 700; }
    .role { font-size: 11pt; font-weight: 700; margin-top: 3px; }
    .contact { margin-top: 3px; font-size: 9pt; }
    h2 { font-size: 13pt; line-height: 1; margin: 10px 0 4px; padding-bottom: 1px; border-bottom: 1.5px solid #111; }
    .line { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
    .entry { margin: 4px 0 6px; }
    .entry-title { font-weight: 700; }
    .italic { font-style: italic; color: #1d4ed8; }
    .location { text-align: right; white-space: nowrap; }
    ul { margin: 2px 0 0 18px; padding: 0; }
    li { margin: 1px 0; }
  </style>
</head>
<body>
  <div class="header">
    <div class="name">[Full Name]</div>
    <div class="role">[Professional Title]</div>
    <div class="contact">[Phone] &nbsp; [Email] &nbsp; [City, State] &nbsp; [LinkedIn] &nbsp; [Portfolio]</div>
  </div>

  <h2>Profile Summary</h2>
  <p>[Write a 2-3 line professional summary highlighting your experience, skills, and career strengths.]</p>

  <h2>Professional Experience</h2>
  <div class="entry">
    <div class="line"><span><span class="entry-title">[Job Title]</span>, <span class="italic">[Company Name]</span></span><span class="location"><b>[City, State]</b> &nbsp; [Start Date - End Date]</span></div>
    <ul><li>[Describe a key responsibility or achievement.]</li><li>[Describe an achievement with measurable impact.]</li></ul>
  </div>
  <div class="entry">
    <div class="line"><span><span class="entry-title">[Job Title]</span>, <span class="italic">[Company Name]</span></span><span class="location"><b>[City, State]</b> &nbsp; [Start Date - End Date]</span></div>
    <ul><li>[Describe a key responsibility or achievement.]</li></ul>
  </div>

  <h2>Skills</h2>
  <ul>
    <li><b>Languages:</b> [Language 1], [Language 2], [Language 3]</li>
    <li><b>Frameworks:</b> [Framework 1], [Framework 2], [Framework 3]</li>
    <li><b>Libraries:</b> [Library 1], [Library 2], [Library 3]</li>
    <li><b>Developer Tools:</b> [Tool 1], [Tool 2], [Tool 3]</li>
    <li><b>Soft Skills:</b> [Skill 1], [Skill 2], [Skill 3]</li>
  </ul>

  <h2>Education</h2>
  <div class="line"><span><b>[Degree / Course]</b> &nbsp; <span class="italic">[Institution Name]</span></span><span class="location"><b>[CGPA / Percentage]</b> &nbsp; [Start Year - End Year]</span></div>
  <div class="line"><span><b>[Class XII - Stream]</b> &nbsp; <span class="italic">[School / Board]</span></span><span class="location"><b>[Percentage]</b> &nbsp; [Start Year - End Year]</span></div>

  <h2>Projects</h2>
  <div class="entry">
    <div class="line"><span><span class="entry-title">[Project Name]</span> - <span class="italic">[Live Link]</span></span><span class="location">[Technology Stack]</span></div>
    <ul><li>[Describe the project, your contribution, and the outcome.]</li></ul>
  </div>
  <div class="entry">
    <div class="line"><span><span class="entry-title">[Project Name]</span> - <span class="italic">[Live Link]</span></span><span class="location">[Technology Stack]</span></div>
    <ul><li>[Describe the project, your contribution, and the outcome.]</li></ul>
  </div>

  <h2>Online Courses &amp; Certifications</h2>
  <ul>
    <li>[Course / Certification Name] - <span class="italic">[Provider]</span></li>
    <li>[Course / Certification Name] - <span class="italic">[Provider]</span></li>
  </ul>

  <h2>Achievements &amp; Leadership</h2>
  <ul><li>[Achievement or leadership responsibility]</li><li>[Achievement or leadership responsibility]</li></ul>
</body>
</html>`
    const file = new Blob(['\ufeff', template], { type: 'application/msword;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'CampusConnect-Resume-Format.doc'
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
