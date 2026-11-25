import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'

const demoPasswordHash = bcrypt.hashSync('password123', 10)

export const store = {
  departments: [
    { _id: 'dept-cse', id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE', description: 'Department of Computer Science & Engineering', isActive: true },
    { _id: 'dept-it', id: 'dept-it', name: 'Information Technology', code: 'IT', description: 'Department of Information Technology', isActive: true },
    { _id: 'dept-ece', id: 'dept-ece', name: 'Electronics & Communication', code: 'ECE', description: 'Department of Electronics & Communication Engineering', isActive: true },
    { _id: 'dept-me', id: 'dept-me', name: 'Mechanical Engineering', code: 'ME', description: 'Department of Mechanical Engineering', isActive: true },
    { _id: 'dept-ee', id: 'dept-ee', name: 'Electrical Engineering', code: 'EE', description: 'Department of Electrical Engineering', isActive: true }
  ],
  users: [
    {
      _id: 'user-arjun',
      id: 'user-arjun',
      name: 'Arjun Rao',
      email: 'arjun@campusconnect.edu',
      passwordHash: demoPasswordHash,
      role: 'student',
      phone: '+91 91234 56789',
      rollNumber: 'CSE2024001',
      branch: 'Computer Science & Engineering',
      department: { _id: 'dept-cse', id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE' },
      graduationBatch: 2027,
      currentSemester: 6,
      cgpa: 7.8,
      activeBacklogs: 0,
      historicalBacklogs: 0,
      isAcademicVerified: true,
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'MongoDB'],
      programmingLanguages: ['JavaScript', 'Python', 'C++'],
      projects: [
        { title: 'CampusConnect Placement Platform', description: 'Full-stack placement portal', techStack: ['React', 'Node.js', 'MongoDB'] }
      ],
      resume: {
        url: 'https://example.com/resumes/arjun-rao-resume.pdf',
        fileName: 'Arjun_Rao_Resume.pdf',
        uploadedAt: new Date().toISOString()
      },
      readinessScore: 78,
      isActive: true
    },
    {
      _id: 'user-officer',
      id: 'user-officer',
      name: 'Dr. Priya Sharma',
      email: 'officer@campusconnect.edu',
      passwordHash: demoPasswordHash,
      role: 'placement_officer',
      phone: '+91 98765 12345',
      branch: 'Placement Administration',
      isActive: true
    },
    {
      _id: 'user-admin',
      id: 'user-admin',
      name: 'CampusConnect Admin',
      email: 'admin@campusconnect.edu',
      passwordHash: demoPasswordHash,
      role: 'admin',
      phone: '+91 98765 43210',
      branch: 'Administration',
      isActive: true
    }
  ],
  companies: [
    {
      _id: 'company-cloudnex',
      id: 'company-cloudnex',
      name: 'Cloudnex Technologies',
      description: 'Global cloud solutions and enterprise engineering provider.',
      industry: 'Information Technology',
      website: 'https://cloudnex.example.com',
      headquarters: 'Bengaluru, India',
      tier: 'Dream',
      contacts: [{ name: 'Kavita Nair', email: 'careers@cloudnex.example.com', phone: '+91 80 4000 1234' }],
      isActive: true
    },
    {
      _id: 'company-finly',
      id: 'company-finly',
      name: 'Finly Financial Platforms',
      description: 'Algorithmic trading and modern embedded payment systems.',
      industry: 'Fintech',
      website: 'https://finly.example.com',
      headquarters: 'Mumbai, India',
      tier: 'Super Dream',
      contacts: [{ name: 'Amit Verma', email: 'talent@finly.example.com', phone: '+91 22 5000 5678' }],
      isActive: true
    },
    {
      _id: 'company-mechworks',
      id: 'company-mechworks',
      name: 'MechWorks Automation',
      description: 'Smart robotics and precision industrial engineering.',
      industry: 'Manufacturing & Robotics',
      website: 'https://mechworks.example.com',
      headquarters: 'Pune, India',
      tier: 'Tier 1',
      contacts: [{ name: 'Sanjay Kulkarni', email: 'hr@mechworks.example.com', phone: '+91 20 6000 9012' }],
      isActive: true
    }
  ],
  drives: [
    {
      _id: 'drive-cloudnex',
      id: 'drive-cloudnex',
      company: { _id: 'company-cloudnex', id: 'company-cloudnex', name: 'Cloudnex Technologies', industry: 'Information Technology', tier: 'Dream' },
      title: 'Associate Software Engineer (SDE-1)',
      description: 'Full-stack engineering position developing distributed microservices and modern UI workflows.',
      employmentType: 'Full-time',
      jobLocation: 'Bengaluru · Hybrid',
      ctc: { minLpa: 12, maxLpa: 16, stipendPerMonth: 45000, breakdownText: '12 - 16 LPA' },
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      eligibility: {
        minimumCgpa: 7.0,
        maximumBacklogs: 0,
        departments: ['dept-cse', 'dept-it'],
        graduationBatches: [2026, 2027],
        requiredSkills: ['JavaScript', 'React', 'Node.js']
      },
      status: 'published',
      applicantsCount: 42
    },
    {
      _id: 'drive-finly',
      id: 'drive-finly',
      company: { _id: 'company-finly', id: 'company-finly', name: 'Finly Financial Platforms', industry: 'Fintech', tier: 'Super Dream' },
      title: 'Product & Quantitative Analyst',
      description: 'High frequency data modeling and algorithmic quantitative analytics pipeline development.',
      employmentType: 'Full-time',
      jobLocation: 'Mumbai · On-site',
      ctc: { minLpa: 14, maxLpa: 18, stipendPerMonth: 50000, breakdownText: '14 - 18 LPA' },
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      eligibility: {
        minimumCgpa: 7.5,
        maximumBacklogs: 0,
        departments: ['dept-cse', 'dept-it'],
        graduationBatches: [2027],
        requiredSkills: ['Python', 'SQL', 'Data Analytics']
      },
      status: 'published',
      applicantsCount: 28
    },
    {
      _id: 'drive-mechworks',
      id: 'drive-mechworks',
      company: { _id: 'company-mechworks', id: 'company-mechworks', name: 'MechWorks Automation', industry: 'Manufacturing & Robotics', tier: 'Tier 1' },
      title: 'Graduate Engineer Trainee (GET)',
      description: 'Engineering role focusing on automated industrial robotic cells and digital manufacturing.',
      employmentType: 'Full-time',
      jobLocation: 'Pune · On-site',
      ctc: { minLpa: 7.5, maxLpa: 9.0, stipendPerMonth: 25000, breakdownText: '7.5 - 9.0 LPA' },
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      eligibility: {
        minimumCgpa: 6.5,
        maximumBacklogs: 1,
        departments: ['dept-me', 'dept-cse'],
        graduationBatches: [2026, 2027],
        requiredSkills: ['CAD', 'Problem Solving']
      },
      status: 'published',
      applicantsCount: 19
    }
  ],
  applications: [
    {
      _id: 'app-cloudnex-arjun',
      id: 'app-cloudnex-arjun',
      student: { _id: 'user-arjun', id: 'user-arjun', name: 'Arjun Rao', email: 'arjun@campusconnect.edu', phone: '+91 91234 56789' },
      drive: {
        _id: 'drive-cloudnex',
        id: 'drive-cloudnex',
        title: 'Associate Software Engineer (SDE-1)',
        company: { name: 'Cloudnex Technologies' },
        ctc: { minLpa: 12, maxLpa: 16 }
      },
      profileSnapshot: {
        cgpa: 7.8,
        activeBacklogs: 0,
        departmentCode: 'CSE',
        branch: 'Computer Science & Engineering',
        graduationBatch: 2027
      },
      coverNote: 'Excited to apply for SDE-1 at Cloudnex Technologies.',
      resumeUsedUrl: 'https://example.com/resumes/arjun-rao-resume.pdf',
      status: 'technical_interview',
      statusHistory: [
        { status: 'applied', remarks: 'Application submitted', timestamp: new Date(Date.now() - 4 * 86400000).toISOString() },
        { status: 'shortlisted', remarks: 'Shortlisted by placement officer', timestamp: new Date(Date.now() - 2 * 86400000).toISOString() },
        { status: 'technical_interview', remarks: 'Cleared coding assessment', timestamp: new Date(Date.now() - 86400000).toISOString() }
      ],
      appliedAt: new Date(Date.now() - 4 * 86400000).toISOString()
    }
  ],
  notifications: [
    {
      _id: 'notif-1',
      recipient: 'user-arjun',
      title: 'Technical Interview Scheduled',
      message: 'Your Cloudnex Technical Interview 1 has been scheduled for tomorrow.',
      type: 'interview_scheduled',
      isRead: false,
      createdAt: new Date().toISOString()
    }
  ],
  rounds: [
    {
      _id: 'round-1',
      id: 'round-1',
      drive: 'drive-cloudnex',
      roundNumber: 1,
      name: 'Online Aptitude & Coding Test',
      type: 'Online Assessment',
      venue: 'HackerEarth Online Test Platform',
      scheduledDate: new Date(Date.now() + 3 * 86400000).toISOString(),
      isCompleted: true,
      candidates: [
        {
          _id: 'c-1',
          student: {
            _id: 'user-arjun',
            name: 'Arjun Rao',
            email: 'arjun@campusconnect.edu',
            phone: '+91 91234 56789',
            profile: { cgpa: 7.8, branch: 'Computer Science & Engineering' }
          },
          attendance: 'present',
          result: 'qualified',
          score: 88,
          feedback: 'Excellent dynamic programming problem solving and clean time complexity analysis.'
        }
      ]
    },
    {
      _id: 'round-2',
      id: 'round-2',
      drive: 'drive-cloudnex',
      roundNumber: 2,
      name: 'Technical Architecture & DSA Interview',
      type: 'Technical Round',
      venue: 'Google Meet (Room CC-TECH-01)',
      scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      isCompleted: false,
      candidates: [
        {
          _id: 'c-1',
          student: {
            _id: 'user-arjun',
            name: 'Arjun Rao',
            email: 'arjun@campusconnect.edu',
            phone: '+91 91234 56789',
            profile: { cgpa: 7.8, branch: 'Computer Science & Engineering' }
          },
          attendance: 'scheduled',
          result: 'pending',
          score: null,
          feedback: 'Scheduled for 11:30 AM IST with Lead Cloud Architect.'
        }
      ]
    },
    {
      _id: 'round-3',
      id: 'round-3',
      drive: 'drive-fintech',
      roundNumber: 1,
      name: 'Quantitative & Algorithmic Problem Solving',
      type: 'Technical Round',
      venue: 'Interview Room 3A, Placement Block',
      scheduledDate: new Date(Date.now() + 5 * 86400000).toISOString(),
      isCompleted: false,
      candidates: [
        {
          _id: 'c-1',
          student: {
            _id: 'user-arjun',
            name: 'Arjun Rao',
            email: 'arjun@campusconnect.edu',
            phone: '+91 91234 56789',
            profile: { cgpa: 7.8, branch: 'Computer Science & Engineering' }
          },
          attendance: 'scheduled',
          result: 'pending',
          score: null,
          feedback: 'Awaiting round slot confirmation.'
        }
      ]
    }
  ],
  attendanceSessions: [],
  mockInterviews: [],
  prepResources: [
    {
      _id: 'prep-1',
      title: 'Mastering Dynamic Programming Patterns',
      category: 'dsa',
      topic: 'Dynamic Programming',
      difficulty: 'Medium',
      markdownContent: 'Covers 0/1 Knapsack, Longest Common Subsequence, and Matrix Chain Multiplication patterns.',
      estimatedMinutes: 30,
      isActive: true
    },
    {
      _id: 'prep-2',
      title: 'React 19 Concurrency & Custom Hooks',
      category: 'react',
      topic: 'Advanced React',
      difficulty: 'Hard',
      markdownContent: 'Deep dive into useTransition, useDeferredValue, and custom hooks optimization.',
      estimatedMinutes: 20,
      isActive: true
    },
    {
      _id: 'prep-3',
      title: 'Database Indexing & Query Plans',
      category: 'dbms',
      topic: 'Indexing',
      difficulty: 'Medium',
      markdownContent: 'Understand clustered vs non-clustered B-trees, compound index prefix rules, and performance tuning.',
      estimatedMinutes: 25,
      isActive: true
    },
    {
      _id: 'prep-4',
      title: 'Quantitative Speed Math Shortcuts',
      category: 'aptitude',
      topic: 'Quantitative Aptitude',
      difficulty: 'Easy',
      markdownContent: 'Essential speed-math shortcuts for time and work, permutation and combination, and percentages.',
      estimatedMinutes: 15,
      isActive: true
    },
    {
      _id: 'prep-5',
      title: 'Behavioral Interviews: The STAR Method',
      category: 'hr',
      topic: 'Behavioral Questions',
      difficulty: 'Easy',
      markdownContent: 'Structured approach to answering conflict, leadership, and setback questions.',
      estimatedMinutes: 15,
      isActive: true
    }
  ],
  auditLogs: [
    {
      _id: 'log-1',
      action: 'DRIVE_PUBLISHED',
      performedBy: { name: 'Dr. Priya Sharma', email: 'officer@campusconnect.edu' },
      targetModel: 'PlacementDrive',
      targetId: 'drive-cloudnex',
      createdAt: new Date().toISOString()
    }
  ]
}

export function createId(prefix) {
  return `${prefix}-${randomUUID().slice(0, 8)}`
}

export function findUserByEmail(email) {
  return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim())
}

export default store
