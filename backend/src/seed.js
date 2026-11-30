import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

import User from './models/User.js'
import StudentProfile from './models/StudentProfile.js'
import Department from './models/Department.js'
import Company from './models/Company.js'
import PlacementDrive from './models/PlacementDrive.js'
import Application from './models/Application.js'
import PreparationResource from './models/PreparationResource.js'
import Announcement from './models/Announcement.js'
import { getMongoUri } from './config/environment.js'

async function seedDatabase() {
  if (process.env.NODE_ENV === 'production') {
    const error = new Error('Demo seeding is disabled in production.')
    error.code = 'SEED_DISABLED_IN_PRODUCTION'
    throw error
  }
  if (!process.argv.includes('--allow-destructive')) {
    const error = new Error('Seeding deletes existing demo collections. Pass --allow-destructive only for an isolated development database.')
    error.code = 'SEED_CONFIRMATION_REQUIRED'
    throw error
  }

  const uri = getMongoUri() || 'mongodb://127.0.0.1:27017/campusconnect'
  console.log('Connecting to the configured MongoDB instance for explicit demo seeding...')

  try {
    await mongoose.connect(uri)
    console.log('MongoDB connected for seeding.')

    // Clear existing collections
    console.log('Clearing existing records...')
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      Department.deleteMany({}),
      Company.deleteMany({}),
      PlacementDrive.deleteMany({}),
      Application.deleteMany({}),
      PreparationResource.deleteMany({}),
      Announcement.deleteMany({})
    ])

    const salt = await bcrypt.genSalt(10)
    const demoPasswordHash = await bcrypt.hash('password123', salt)

    // 1. Seed Departments
    console.log('Seeding departments...')
    const departments = await Department.create([
      { name: 'Computer Science & Engineering', code: 'CSE', description: 'Department of Computer Science & Engineering' },
      { name: 'Information Technology', code: 'IT', description: 'Department of Information Technology' },
      { name: 'Electronics & Communication', code: 'ECE', description: 'Department of Electronics & Communication Engineering' },
      { name: 'Mechanical Engineering', code: 'ME', description: 'Department of Mechanical Engineering' },
      { name: 'Electrical Engineering', code: 'EE', description: 'Department of Electrical Engineering' }
    ])

    const [cseDept, itDept, eceDept, meDept] = departments

    // 2. Seed Users
    console.log('Seeding users...')
    const [adminUser, officerUser, studentUser1, studentUser2] = await User.create([
      {
        name: 'CampusConnect Admin',
        email: 'admin@campusconnect.edu',
        passwordHash: demoPasswordHash,
        role: 'admin',
        phone: '+91 98765 43210',
        isActive: true,
        isEmailVerified: true
      },
      {
        name: 'Dr. Priya Sharma',
        email: 'officer@campusconnect.edu',
        passwordHash: demoPasswordHash,
        role: 'placement_officer',
        phone: '+91 98765 12345',
        isActive: true,
        isEmailVerified: true
      },
      {
        name: 'Arjun Rao',
        email: 'arjun@campusconnect.edu',
        passwordHash: demoPasswordHash,
        role: 'student',
        phone: '+91 91234 56789',
        isActive: true,
        isEmailVerified: true
      },
      {
        name: 'Sneha Patel',
        email: 'sneha@campusconnect.edu',
        passwordHash: demoPasswordHash,
        role: 'student',
        phone: '+91 92345 67890',
        isActive: true,
        isEmailVerified: true
      }
    ])

    // 3. Seed Student Profiles
    console.log('Seeding student profiles...')
    await StudentProfile.create([
      {
        user: studentUser1._id,
        rollNumber: 'CSE2024001',
        collegeName: 'National Institute of Technology',
        department: cseDept._id,
        branch: 'Computer Science & Engineering',
        graduationBatch: 2027,
        currentSemester: 6,
        cgpa: 7.8,
        activeBacklogs: 0,
        historicalBacklogs: 0,
        isAcademicVerified: true,
        verifiedBy: officerUser._id,
        verifiedAt: new Date(),
        skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Python'],
        programmingLanguages: ['JavaScript', 'Python', 'C++', 'Java'],
        projects: [
          {
            title: 'CampusConnect Placement Portal',
            description: 'A comprehensive campus placement management platform built on MERN stack with automated eligibility checking.',
            techStack: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
            githubUrl: 'https://github.com/example/campusconnect'
          },
          {
            title: 'Real-time Chat Engine',
            description: 'Scalable WebSocket messaging application with room subscription.',
            techStack: ['Node.js', 'Socket.IO', 'Redis']
          }
        ],
        githubUrl: 'https://github.com/arjunrao',
        linkedinUrl: 'https://linkedin.com/in/arjunrao',
        resume: {
          url: 'https://example.com/resumes/arjun-rao-resume.pdf',
          fileName: 'Arjun_Rao_Resume.pdf',
          uploadedAt: new Date()
        },
        readinessScore: 78
      },
      {
        user: studentUser2._id,
        rollNumber: 'IT2024045',
        collegeName: 'National Institute of Technology',
        department: itDept._id,
        branch: 'Information Technology',
        graduationBatch: 2027,
        currentSemester: 6,
        cgpa: 8.6,
        activeBacklogs: 0,
        historicalBacklogs: 0,
        isAcademicVerified: true,
        verifiedBy: officerUser._id,
        verifiedAt: new Date(),
        skills: ['TypeScript', 'React', 'Docker', 'PostgreSQL', 'Golang'],
        programmingLanguages: ['TypeScript', 'Golang', 'Java'],
        projects: [
          {
            title: 'Distributed Task Queue',
            description: 'High-throughput async job processor with priority scheduling.',
            techStack: ['Golang', 'Docker', 'Redis']
          }
        ],
        githubUrl: 'https://github.com/snehapatel',
        linkedinUrl: 'https://linkedin.com/in/snehapatel',
        resume: {
          url: 'https://example.com/resumes/sneha-patel-resume.pdf',
          fileName: 'Sneha_Patel_Resume.pdf',
          uploadedAt: new Date()
        },
        readinessScore: 88
      }
    ])

    // 4. Seed Companies
    console.log('Seeding companies...')
    const [cloudnex, finly, mechworks] = await Company.create([
      {
        name: 'Cloudnex Technologies',
        description: 'Global cloud solutions and enterprise engineering provider serving Fortune 500 organizations.',
        website: 'https://cloudnex.example.com',
        industry: 'Information Technology',
        headquarters: 'Bengaluru, India',
        tier: 'Dream',
        contacts: [{ name: 'Kavita Nair', email: 'careers@cloudnex.example.com', phone: '+91 80 4000 1234', designation: 'Head of Campus Talent' }],
        createdBy: officerUser._id,
        isActive: true
      },
      {
        name: 'Finly Financial Platforms',
        description: 'Next-generation algorithmic trading, personal wealth, and embedded payment infrastructure.',
        website: 'https://finly.example.com',
        industry: 'Fintech',
        headquarters: 'Mumbai, India',
        tier: 'Super Dream',
        contacts: [{ name: 'Amit Verma', email: 'talent@finly.example.com', phone: '+91 22 5000 5678', designation: 'Technical Recruiting Lead' }],
        createdBy: officerUser._id,
        isActive: true
      },
      {
        name: 'MechWorks Automation',
        description: 'Industrial robotics, smart manufacturing systems, and precision automotive engineering.',
        website: 'https://mechworks.example.com',
        industry: 'Engineering & Automation',
        headquarters: 'Pune, India',
        tier: 'Tier 1',
        contacts: [{ name: 'Sanjay Kulkarni', email: 'hr@mechworks.example.com', phone: '+91 20 6000 9012', designation: 'University Relations' }],
        createdBy: officerUser._id,
        isActive: true
      }
    ])

    // 5. Seed Placement Drives
    console.log('Seeding placement drives...')
    const now = new Date()
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    const in45Days = new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000)
    const in15Days = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000)

    const [drive1, drive2] = await PlacementDrive.create([
      {
        company: cloudnex._id,
        title: 'Associate Software Engineer (SDE-1)',
        description: 'We are seeking passionate engineers with strong foundation in data structures, algorithms, and full-stack web architectures. You will develop resilient microservices and modern frontend applications.',
        employmentType: 'Full-time',
        jobLocation: 'Bengaluru · Hybrid',
        ctc: {
          minLpa: 12,
          maxLpa: 16,
          stipendPerMonth: 45000,
          breakdownText: 'Base: 12 LPA, Performance Bonus: 2 LPA, Retention: 2 LPA'
        },
        deadline: in30Days,
        driveDate: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000),
        eligibility: {
          minimumCgpa: 7.0,
          maximumBacklogs: 0,
          departments: [cseDept._id, itDept._id, eceDept._id],
          graduationBatches: [2026, 2027],
          requiredSkills: ['JavaScript', 'React', 'Data Structures', 'REST APIs'],
          additionalCriteria: 'Minimum 65% aggregate in 10th and 12th standard.'
        },
        selectionProcess: [
          { stepNumber: 1, name: 'Online Coding Assessment', description: '90 minutes coding & aptitude test' },
          { stepNumber: 2, name: 'Technical Interview 1', description: 'DSA, System Architecture, Code Pair' },
          { stepNumber: 3, name: 'Techno-Managerial & HR Round', description: 'Behavioral & values fit' }
        ],
        status: 'published',
        createdBy: officerUser._id,
        publishedAt: now
      },
      {
        company: finly._id,
        title: 'Product & Quantitative Analyst',
        description: 'Join our quantitative research and financial modeling division. Analyze high-frequency market trends and build automated reporting pipelines.',
        employmentType: 'Full-time',
        jobLocation: 'Mumbai · On-site',
        ctc: {
          minLpa: 14,
          maxLpa: 18,
          stipendPerMonth: 50000,
          breakdownText: '14 LPA fixed + 4 LPA performance variable'
        },
        deadline: in45Days,
        eligibility: {
          minimumCgpa: 7.5,
          maximumBacklogs: 0,
          departments: [cseDept._id, itDept._id],
          graduationBatches: [2027],
          requiredSkills: ['Python', 'SQL', 'Data Analytics', 'Probability & Statistics']
        },
        selectionProcess: [
          { stepNumber: 1, name: 'Quantitative Aptitude & Logic Assessment' },
          { stepNumber: 2, name: 'Technical Case Study & Python Test' },
          { stepNumber: 3, name: 'Leadership & Culture Fit' }
        ],
        status: 'published',
        createdBy: officerUser._id,
        publishedAt: now
      },
      {
        company: mechworks._id,
        title: 'Graduate Engineer Trainee (GET)',
        description: 'Engineering role focusing on PLC programming, industrial robotic cells, and digital manufacturing workflows.',
        employmentType: 'Full-time',
        jobLocation: 'Pune · On-site',
        ctc: {
          minLpa: 7.5,
          maxLpa: 9.0,
          stipendPerMonth: 25000,
          breakdownText: '7.5 LPA all-inclusive'
        },
        deadline: in15Days,
        eligibility: {
          minimumCgpa: 6.5,
          maximumBacklogs: 1,
          departments: [meDept._id, cseDept._id],
          graduationBatches: [2026, 2027],
          requiredSkills: ['CAD', 'Problem Solving', 'Basics of Programming']
        },
        status: 'published',
        createdBy: officerUser._id,
        publishedAt: now
      }
    ])

    // 6. Seed Applications
    console.log('Seeding sample application...')
    await Application.create({
      student: studentUser1._id,
      drive: drive1._id,
      profileSnapshot: {
        cgpa: 7.8,
        activeBacklogs: 0,
        departmentCode: 'CSE',
        branch: 'Computer Science & Engineering',
        graduationBatch: 2027,
        resumeUrl: 'https://example.com/resumes/arjun-rao-resume.pdf'
      },
      coverNote: 'Excited to apply for the SDE-1 position at Cloudnex Technologies. I have practical experience building MERN stack microservices.',
      resumeUsedUrl: 'https://example.com/resumes/arjun-rao-resume.pdf',
      status: 'technical_interview',
      currentRoundNumber: 2,
      statusHistory: [
        { status: 'applied', updatedBy: studentUser1._id, remarks: 'Applied via portal', timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) },
        { status: 'shortlisted', updatedBy: officerUser._id, remarks: 'Shortlisted based on CGPA and project portfolio', timestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000) },
        { status: 'technical_interview', updatedBy: officerUser._id, remarks: 'Cleared coding assessment with 95% score', timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) }
      ],
      appliedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
    })

    // 7. Seed Preparation Resources
    console.log('Seeding preparation resources...')
    await PreparationResource.create([
      {
        title: 'Mastering Dynamic Programming Patterns',
        category: 'dsa',
        topic: 'Dynamic Programming',
        difficulty: 'Medium',
        contentType: 'article',
        markdownContent: 'Covers the 0/1 Knapsack, Longest Common Subsequence, and Matrix Chain Multiplication patterns with optimal space complexity.',
        tags: ['DSA', 'DP', 'Algorithms', 'Interview Prep'],
        estimatedMinutes: 30,
        isActive: true
      },
      {
        title: 'React 19 Hooks & Concurrency Internals',
        category: 'react',
        topic: 'Advanced React',
        difficulty: 'Hard',
        contentType: 'cheat_sheet',
        markdownContent: 'Deep dive into useTransition, useDeferredValue, and custom hooks optimization.',
        tags: ['React', 'Frontend', 'JavaScript'],
        estimatedMinutes: 20,
        isActive: true
      },
      {
        title: 'Database Indexing, B-Trees & Query Optimization',
        category: 'dbms',
        topic: 'Indexing & Sharding',
        difficulty: 'Medium',
        contentType: 'article',
        markdownContent: 'Understand clustered vs non-clustered indexes, compound index prefix rules, and query execution plans.',
        tags: ['DBMS', 'MongoDB', 'SQL', 'Performance'],
        estimatedMinutes: 25,
        isActive: true
      },
      {
        title: 'Top 50 Aptitude & Quantitative Formulas',
        category: 'aptitude',
        topic: 'Speed Math & Probability',
        difficulty: 'Easy',
        contentType: 'cheat_sheet',
        markdownContent: 'Key speed-math shortcuts for time and work, permutation and combination, and data interpretation.',
        tags: ['Aptitude', 'Calculations', 'Screening'],
        estimatedMinutes: 15,
        isActive: true
      },
      {
        title: 'Behavioral Interviews: The STAR Method Guide',
        category: 'hr',
        topic: 'Behavioral Questions',
        difficulty: 'Easy',
        contentType: 'article',
        markdownContent: 'How to structure answers to conflict, failure, and leadership questions using Situation, Task, Action, Result.',
        tags: ['HR', 'Behavioral', 'STAR Method'],
        estimatedMinutes: 15,
        isActive: true
      }
    ])

    // 8. Seed Announcements
    console.log('Seeding announcements...')
    await Announcement.create([
      {
        title: 'Campus Placement Season 2026-27 Officially Commenced',
        content: 'All final year and pre-final year students are requested to complete and verify their academic profile on CampusConnect. Ensure updated resumes are uploaded before drive deadlines.',
        author: officerUser._id,
        targetAudience: 'students',
        priority: 'high',
        createdAt: now
      },
      {
        title: 'Cloudnex Technologies Pre-Placement Talk',
        content: 'Cloudnex will be hosting a virtual pre-placement interaction this Friday at 4:00 PM. Link will be accessible under the drive details page.',
        author: officerUser._id,
        targetAudience: 'department_specific',
        targetDepartments: [cseDept._id, itDept._id],
        priority: 'medium',
        createdAt: now
      }
    ])

    console.log('\n=========================================')
    console.log('🎉 CampusConnect Database Seeded Successfully!')
    console.log('=========================================')
    console.log('Demo accounts are available with the documented development credentials.')
    console.log('=========================================\n')

    await mongoose.disconnect()
    process.exit(0)
  } catch (error) {
    console.error(JSON.stringify({
      event: 'database_seed_failed',
      errorName: error.name || 'Error',
      code: error.code || 'UNKNOWN'
    }))
    try {
      await mongoose.disconnect()
    } catch (disconnectError) {
      console.error(JSON.stringify({
        event: 'database_seed_cleanup_failed',
        errorName: disconnectError.name || 'Error'
      }))
    }
    process.exit(1)
  }
}

seedDatabase()
