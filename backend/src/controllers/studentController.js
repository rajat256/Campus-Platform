import StudentProfile from '../models/StudentProfile.js'
import Department from '../models/Department.js'
import PlacementDrive from '../models/PlacementDrive.js'
import Application from '../models/Application.js'
import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { checkEligibility } from '../services/eligibilityEngine.js'
import { calculateOpportunityMatch } from '../services/recommendationService.js'
import { notifyAndEmit } from '../services/notificationService.js'
import { createStudentMonthlyActivity, getStudentActivityDateRange } from '../services/studentDashboardAnalytics.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { escapeRegex, parseQueryValue, parseSearchTerm } from '../utils/query.js'
import { toSafeUser } from '../utils/safeUser.js'

export async function getProfile(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const profile = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      return successResponse(res, { profile: toSafeUser(profile), user: toSafeUser(req.user) })
    }

    const profile = await StudentProfile.findOne({ user: req.user._id })
      .populate('department')
      .populate('verifiedBy', 'name email')

    if (!profile) {
      throw new AppError('Student profile not found.', 404)
    }

    return successResponse(res, { profile, user: toSafeUser(req.user) })
  } catch (err) {
    next(err)
  }
}

export async function updateProfile(req, res, next) {
  try {
    const {
      name,
      phone,
      skills,
      programmingLanguages,
      projects,
      certifications,
      experience,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      collegeName,
      currentSemester,
      cgpa,
      activeBacklogs,
      historicalBacklogs,
      branch,
      graduationBatch,
      departmentCode,
      careerPreferences
    } = req.body

    if (!isDatabaseConnected()) {
      const user = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      let academicChanged = false
      if (user) {
        const normalizedDepartmentCode = departmentCode === undefined
          ? undefined
          : String(departmentCode).toUpperCase().trim()
        const department = normalizedDepartmentCode === undefined
          ? undefined
          : store.departments.find((item) => item.code === normalizedDepartmentCode)
        if (normalizedDepartmentCode !== undefined && !department) {
          throw new AppError('Department not found.', 400)
        }

        academicChanged = (
          (cgpa !== undefined && Number(cgpa) !== Number(user.cgpa)) ||
          (activeBacklogs !== undefined && Number(activeBacklogs) !== Number(user.activeBacklogs)) ||
          (historicalBacklogs !== undefined && Number(historicalBacklogs) !== Number(user.historicalBacklogs)) ||
          (branch !== undefined && branch !== user.branch) ||
          (graduationBatch !== undefined && Number(graduationBatch) !== Number(user.graduationBatch)) ||
          (normalizedDepartmentCode !== undefined &&
            normalizedDepartmentCode !== String(user.departmentCode || user.department?.code || '').toUpperCase())
        )

        if (name) user.name = name.trim()
        if (phone !== undefined) user.phone = phone.trim()
        if (skills !== undefined) user.skills = skills
        if (programmingLanguages !== undefined) user.programmingLanguages = programmingLanguages
        if (projects !== undefined) user.projects = projects
        if (certifications !== undefined) user.certifications = certifications
        if (experience !== undefined) user.experience = experience
        if (githubUrl !== undefined) user.githubUrl = githubUrl
        if (linkedinUrl !== undefined) user.linkedinUrl = linkedinUrl
        if (portfolioUrl !== undefined) user.portfolioUrl = portfolioUrl
        if (collegeName !== undefined) user.collegeName = collegeName
        if (currentSemester !== undefined) user.currentSemester = Number(currentSemester)
        if (cgpa !== undefined) user.cgpa = Number(cgpa)
        if (activeBacklogs !== undefined) user.activeBacklogs = Number(activeBacklogs)
        if (historicalBacklogs !== undefined) user.historicalBacklogs = Number(historicalBacklogs)
        if (branch !== undefined) user.branch = branch
        if (graduationBatch !== undefined) user.graduationBatch = Number(graduationBatch)
        if (department !== undefined) {
          user.departmentCode = normalizedDepartmentCode
          user.department = { ...department }
        }
        if (user.profile && typeof user.profile === 'object') {
          if (cgpa !== undefined) user.profile.cgpa = user.cgpa
          if (activeBacklogs !== undefined) user.profile.activeBacklogs = user.activeBacklogs
          if (historicalBacklogs !== undefined) user.profile.historicalBacklogs = user.historicalBacklogs
          if (branch !== undefined) user.profile.branch = user.branch
          if (graduationBatch !== undefined) user.profile.graduationBatch = user.graduationBatch
          if (department !== undefined) user.profile.department = { ...department }
        }
        if (academicChanged) {
          user.isAcademicVerified = false
          user.verifiedBy = null
          user.verifiedAt = null
          if (user.profile && typeof user.profile === 'object') {
            user.profile.isAcademicVerified = false
            user.profile.verifiedBy = null
            user.profile.verifiedAt = null
          }
        }
        if (careerPreferences !== undefined) user.careerPreferences = careerPreferences
      }
      const safeUser = toSafeUser(user)
      return successResponse(
        res,
        { profile: safeUser, user: safeUser },
        academicChanged
          ? 'Profile updated. Academic changes are pending placement department review.'
          : 'Profile updated successfully'
      )
    }

    const profile = await StudentProfile.findOne({ user: req.user._id })
    if (!profile) {
      throw new AppError('Student profile not found.', 404)
    }

    if (skills !== undefined) profile.skills = skills
    if (programmingLanguages !== undefined) profile.programmingLanguages = programmingLanguages
    if (projects !== undefined) profile.projects = projects
    if (certifications !== undefined) profile.certifications = certifications
    if (experience !== undefined) profile.experience = experience
    if (githubUrl !== undefined) profile.githubUrl = githubUrl
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl
    if (careerPreferences !== undefined) profile.careerPreferences = careerPreferences
    if (collegeName !== undefined) profile.collegeName = collegeName
    if (currentSemester !== undefined) profile.currentSemester = Number(currentSemester)

    const department = departmentCode === undefined
      ? null
      : await Department.findOne({ code: String(departmentCode).toUpperCase().trim() })
    if (departmentCode !== undefined && !department) {
      throw new AppError('Department not found.', 400)
    }

    const academicChanged = (
      (cgpa !== undefined && Number(cgpa) !== Number(profile.cgpa)) ||
      (activeBacklogs !== undefined && Number(activeBacklogs) !== Number(profile.activeBacklogs)) ||
      (historicalBacklogs !== undefined && Number(historicalBacklogs) !== Number(profile.historicalBacklogs)) ||
      (branch !== undefined && branch !== profile.branch) ||
      (graduationBatch !== undefined && Number(graduationBatch) !== Number(profile.graduationBatch)) ||
      (department !== null && String(department._id) !== String(profile.department))
    )

    if (cgpa !== undefined) profile.cgpa = Number(cgpa)
    if (activeBacklogs !== undefined) profile.activeBacklogs = Number(activeBacklogs)
    if (historicalBacklogs !== undefined) profile.historicalBacklogs = Number(historicalBacklogs)
    if (branch !== undefined) profile.branch = branch
    if (graduationBatch !== undefined) profile.graduationBatch = Number(graduationBatch)
    if (department !== null) {
      profile.department = department._id
    } else if (req.body.department !== undefined) {
      profile.department = req.body.department
    }
    if (academicChanged) {
      profile.isAcademicVerified = false
      profile.verifiedBy = null
      profile.verifiedAt = null
    }

    await profile.save()

    const userUpdates = {}
    if (name) userUpdates.name = name.trim()
    if (phone !== undefined) userUpdates.phone = phone.trim()
    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(req.user._id, userUpdates)
    }

    const updatedUser = toSafeUser(await User.findById(req.user._id))
    const updated = await StudentProfile.findById(profile._id).populate('department')
    return successResponse(
      res,
      { profile: updated, user: updatedUser },
      academicChanged
        ? 'Profile updated. Academic changes are pending placement department review.'
        : 'Profile updated successfully'
    )
  } catch (err) {
    next(err)
  }
}

export async function uploadCoverLetter(req, res, next) {
  try {
    if (!req.file) throw new AppError('No cover-letter file was uploaded.', 400)
    const coverLetter = {
      url: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      fileName: req.file.originalname,
      uploadedAt: new Date()
    }
    if (!isDatabaseConnected()) {
      const user = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      if (user) user.coverLetter = coverLetter
      return successResponse(res, { coverLetter }, 'Cover letter uploaded successfully', 201)
    }
    const profile = await StudentProfile.findOne({ user: req.user._id })
    if (!profile) throw new AppError('Student profile not found.', 404)
    profile.coverLetter = coverLetter
    await profile.save()
    return successResponse(res, { coverLetter: profile.coverLetter }, 'Cover letter uploaded successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function uploadResumeFile(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError('No resume file was uploaded.', 400)
    }

    const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    const resumeData = {
      url: fileBase64,
      fileName: req.file.originalname,
      uploadedAt: new Date()
    }

    if (!isDatabaseConnected()) {
      const user = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      if (user) user.resume = resumeData
      return successResponse(res, { resume: resumeData }, 'Resume uploaded successfully', 201)
    }

    const profile = await StudentProfile.findOne({ user: req.user._id })
    if (!profile) {
      throw new AppError('Student profile not found.', 404)
    }

    profile.resume = resumeData
    await profile.save()
    return successResponse(res, { resume: profile.resume }, 'Resume uploaded successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function getDashboard(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      const myApps = store.applications.filter((a) => (a.student?._id || a.student) === (req.user._id || req.user.id))
      const publishedDrives = store.drives.filter((drive) =>
        !drive.archivedAt && ['published', 'open'].includes(drive.status)
      )
      return successResponse(res, {
        profileCompletion: 85,
        isAcademicVerified: true,
        totalPublishedDrives: publishedDrives.length,
        eligibleDrivesCount: store.drives.filter((drive) => !drive.archivedAt).length,
        totalApplications: myApps.length,
        shortlistedApplications: myApps.filter((a) => a.status === 'technical_interview').length,
        upcomingDeadlines: store.drives.filter((drive) => !drive.archivedAt).slice(0, 3),
        recentNotifications: store.notifications,
        readinessScore: student?.readinessScore || 78,
        activityByMonth: createStudentMonthlyActivity(store.drives, myApps)
      })
    }

    const profile = await StudentProfile.findOne({ user: req.user._id }).populate('department')
    if (!profile) {
      throw new AppError('Student profile not found.', 404)
    }

    const now = new Date()
    const { start: activityStart, end: activityEnd } = getStudentActivityDateRange(now)
    const [allPublishedDrives, myApplications, recentNotifications, activityDrives] = await Promise.all([
      PlacementDrive.find({ status: { $in: ['published', 'open'] }, archivedAt: null }).populate('company', 'name logo').sort({ deadline: 1 }),
      Application.find({ student: req.user._id }),
      Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(5),
      PlacementDrive.find({
        status: { $in: ['published', 'open', 'closed'] },
        archivedAt: null,
        $or: [
          { publishedAt: { $gte: activityStart, $lt: activityEnd } },
          { publishedAt: null, createdAt: { $gte: activityStart, $lt: activityEnd } }
        ]
      }).select('status publishedAt createdAt archivedAt').lean()
    ])

    let eligibleCount = 0
    const upcomingDeadlines = []
    const appliedDriveIds = new Set(myApplications.map((a) => a.drive.toString()))

    for (const drive of allPublishedDrives) {
      const { isEligible } = checkEligibility(profile, drive)
      if (isEligible) eligibleCount += 1
      if (new Date(drive.deadline) >= now && upcomingDeadlines.length < 5) {
        upcomingDeadlines.push({
          ...drive.toObject(),
          isEligible,
          hasApplied: appliedDriveIds.has(drive._id.toString())
        })
      }
    }

    const shortlistedCount = myApplications.filter((a) =>
      ['shortlisted', 'assessment_scheduled', 'technical_interview', 'hr_interview', 'selected'].includes(a.status)
    ).length

    let completion = 20
    if (profile.cgpa > 0) completion += 15
    if (profile.department) completion += 10
    if (profile.skills && profile.skills.length > 0) completion += 15
    if (profile.projects && profile.projects.length > 0) completion += 15
    if (profile.resume?.url) completion += 15
    if (profile.githubUrl || profile.linkedinUrl) completion += 10

    return successResponse(res, {
      profileCompletion: Math.min(completion, 100),
      isAcademicVerified: profile.isAcademicVerified,
      totalPublishedDrives: allPublishedDrives.length,
      eligibleDrivesCount: eligibleCount,
      totalApplications: myApplications.length,
      shortlistedApplications: shortlistedCount,
      upcomingDeadlines,
      recentNotifications,
      readinessScore: profile.readinessScore || 0,
      activityByMonth: createStudentMonthlyActivity(activityDrives, myApplications, now)
    })
  } catch (err) {
    next(err)
  }
}

export async function getOpportunities(req, res, next) {
  try {
    const search = parseSearchTerm(req.query.search)
    const { page, limit, skip } = parsePaginationParams(req.query)
    const type = parseQueryValue(req.query.type, { field: 'type' })
    const departmentId = parseQueryValue(req.query.departmentId, { field: 'departmentId' })

    if (!isDatabaseConnected()) {
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      const studentApps = store.applications.filter((a) => (a.student?._id || a.student?.id || a.student) === (req.user._id || req.user.id))
      const appMap = new Map()
      studentApps.forEach((a) => appMap.set(a.drive?._id || a.drive?.id || a.drive, a))

      const activeDrives = store.drives.filter((drive) => !drive.archivedAt)
      const enriched = activeDrives.map((d) => {
        const { isEligible, reasons } = checkEligibility(student, d)
        const app = appMap.get(d._id || d.id) || null
        const recommendation = calculateOpportunityMatch(student, d)
        return {
          ...d,
          isEligible,
          eligibilityReasons: reasons,
          recommendation,
          hasApplied: Boolean(app),
          application: app
        }
      })
      enriched.sort((a, b) => (b.recommendation?.score || 0) - (a.recommendation?.score || 0))
      const total = enriched.length
      return paginatedResponse(res, enriched.slice(skip, skip + limit), page, limit, total)
    }

    const profile = await StudentProfile.findOne({ user: req.user._id }).populate('department')
    const filter = { status: { $in: ['published', 'open'] }, archivedAt: null }

    if (type) filter.employmentType = type
    if (departmentId) filter['eligibility.departments'] = departmentId

    if (search) {
      filter.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { 'eligibility.requiredSkills': { $regex: escapeRegex(search), $options: 'i' } }
      ]
    }

    const [drives, total] = await Promise.all([
      PlacementDrive.find(filter)
        .populate('company', 'name logo industry website tier')
        .populate('eligibility.departments', 'name code')
        .sort({ deadline: 1, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PlacementDrive.countDocuments(filter)
    ])

    const studentApps = await Application.find({
      student: req.user._id,
      drive: { $in: drives.map((drive) => drive._id) }
    }).select('drive status appliedAt').lean()
    const appMap = new Map()
    studentApps.forEach((a) => appMap.set(a.drive.toString(), a))

    const enrichedDrives = drives.map((drive) => {
      const driveObj = drive
      const { isEligible, reasons } = checkEligibility(profile, drive)
      const recommendation = calculateOpportunityMatch(profile, drive)
      const application = appMap.get(drive._id.toString()) || null

      return {
        ...driveObj,
        isEligible,
        eligibilityReasons: reasons,
        recommendation,
        hasApplied: Boolean(application),
        application
      }
    })

    return paginatedResponse(res, enrichedDrives, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function checkDriveEligibility(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (!drive || drive.archivedAt) throw new AppError('Placement drive not found.', 404)
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))
      const result = checkEligibility(student, drive)
      return successResponse(res, { drive, ...result })
    }

    const drive = await PlacementDrive.findOne({ _id: req.params.id, archivedAt: null })
      .populate('company', 'name logo')
      .populate('eligibility.departments', 'name code')

    if (!drive) {
      throw new AppError('Placement drive not found.', 404)
    }

    const profile = await StudentProfile.findOne({ user: req.user._id }).populate('department')
    const result = checkEligibility(profile, drive)
    const existingApp = await Application.findOne({ student: req.user._id, drive: drive._id })

    return successResponse(res, {
      drive,
      ...result,
      hasApplied: Boolean(existingApp),
      application: existingApp
    })
  } catch (err) {
    next(err)
  }
}

export async function getApplications(req, res, next) {
  try {
    const { page, limit, skip } = parsePaginationParams(req.query)

    if (!isDatabaseConnected()) {
      const myApps = store.applications.filter((a) => (a.student?._id || a.student?.id || a.student) === (req.user._id || req.user.id))
      myApps.sort((left, right) => new Date(right.appliedAt || 0) - new Date(left.appliedAt || 0))
      const total = myApps.length
      return paginatedResponse(res, myApps.slice(skip, skip + limit), page, limit, total)
    }

    const filter = { student: req.user._id }
    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate({
          path: 'drive',
          populate: { path: 'company', select: 'name logo industry tier' }
        })
        .sort({ appliedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Application.countDocuments(filter)
    ])

    return paginatedResponse(res, applications, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function submitApplication(req, res, next) {
  try {
    const { driveId, coverNote } = req.body
    if (!driveId) {
      throw new AppError('Drive ID is required.', 400)
    }

    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === driveId)
      if (!drive) throw new AppError('Placement drive not found.', 404)
      if (drive.archivedAt || !['published', 'open'].includes(drive.status)) {
        throw new AppError('Drive is either unavailable or closed for applications.', 400)
      }
      const student = store.users.find((u) => (u._id || u.id) === (req.user._id || req.user.id))

      const existing = store.applications.find((a) => (a.drive?._id || a.drive?.id || a.drive) === driveId && (a.student?._id || a.student) === (req.user._id || req.user.id))
      if (existing) throw new AppError('You have already applied to this placement drive.', 409)

      const newApp = {
        _id: createId('app'),
        id: createId('app'),
        student: { _id: student._id || student.id, name: student.name, email: student.email },
        drive: { _id: drive._id || drive.id, title: drive.title, company: drive.company },
        profileSnapshot: { cgpa: student.cgpa, branch: student.branch, graduationBatch: student.graduationBatch },
        coverNote,
        status: 'applied',
        statusHistory: [{ status: 'applied', remarks: 'Application submitted', timestamp: new Date().toISOString() }],
        appliedAt: new Date().toISOString()
      }
      store.applications.push(newApp)
      return successResponse(res, { application: newApp }, 'Application submitted successfully', 201)
    }

    const drive = await PlacementDrive.findOne({ _id: driveId, archivedAt: null }).populate('company', 'name')
    if (!drive || !['published', 'open'].includes(drive.status)) {
      throw new AppError('Drive is either unavailable or closed for applications.', 400)
    }

    const profile = await StudentProfile.findOne({ user: req.user._id }).populate('department')
    if (!profile) throw new AppError('Student profile not found.', 404)

    const { isEligible, reasons } = checkEligibility(profile, drive)
    if (!isEligible) {
      return res.status(422).json({
        success: false,
        message: 'You are not eligible to apply for this drive.',
        reasons
      })
    }

    const existing = await Application.findOne({ student: req.user._id, drive: driveId })
    if (existing) {
      throw new AppError('You have already applied to this placement drive.', 409)
    }

    const resumeUrl = profile.resume?.url
    if (!resumeUrl) {
      throw new AppError('Please upload your resume in your profile before applying.', 400)
    }

    const profileSnapshot = {
      cgpa: profile.cgpa,
      activeBacklogs: profile.activeBacklogs,
      departmentCode: profile.department?.code || '',
      branch: profile.branch,
      graduationBatch: profile.graduationBatch,
      resumeUrl
    }

    const application = await Application.create({
      student: req.user._id,
      drive: driveId,
      profileSnapshot,
      coverNote: coverNote?.trim() || '',
      resumeUsedUrl: resumeUrl,
      status: 'applied',
      statusHistory: [
        {
          status: 'applied',
          updatedBy: req.user._id,
          remarks: 'Application submitted successfully by student.',
          timestamp: new Date()
        }
      ],
      appliedAt: new Date()
    })

    const io = req.app.get('io')
    await notifyAndEmit(io, {
      recipient: req.user._id,
      title: 'Application Submitted',
      message: `Your application for ${drive.title} at ${drive.company?.name || 'Company'} was received.`,
      type: 'application_submitted',
      link: `/applications/${application._id}`
    })

    return successResponse(res, { application }, 'Application submitted successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function withdrawApplication(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const app = store.applications.find((a) => (a._id || a.id) === req.params.id)
      if (!app) throw new AppError('Application not found.', 404)
      app.status = 'withdrawn'
      return successResponse(res, { application: app }, 'Application withdrawn successfully')
    }

    const application = await Application.findOne({ _id: req.params.id, student: req.user._id })
    if (!application) {
      throw new AppError('Application not found.', 404)
    }

    application.status = 'withdrawn'
    application.withdrawnReason = req.body.reason || 'Withdrawn by student'
    application.statusHistory.push({
      status: 'withdrawn',
      updatedBy: req.user._id,
      remarks: application.withdrawnReason,
      timestamp: new Date()
    })

    await application.save()
    return successResponse(res, { application }, 'Application withdrawn successfully')
  } catch (err) {
    next(err)
  }
}

export default {
  getProfile,
  updateProfile,
  uploadResumeFile,
  uploadCoverLetter,
  getDashboard,
  getOpportunities,
  checkDriveEligibility,
  getApplications,
  submitApplication,
  withdrawApplication
}
