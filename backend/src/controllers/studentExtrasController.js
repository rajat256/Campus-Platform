import StudentProfile from '../models/StudentProfile.js'
import MockInterview from '../models/MockInterview.js'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import {
  AppError,
  createPaginationMetadata,
  parsePaginationParams,
  successResponse
} from '../utils/apiResponse.js'
import { toSafeUser } from '../utils/safeUser.js'

function getStoredStudent(userId) {
  return store.users.find((user) => (user._id || user.id) === userId)
}

function validateInternship(payload) {
  const company = String(payload.company || '').trim()
  const role = String(payload.role || '').trim()
  const startDate = new Date(payload.startDate)
  const endDate = payload.endDate ? new Date(payload.endDate) : null
  const stipend = payload.stipend == null || payload.stipend === '' ? null : Number(payload.stipend)

  if (!company || !role || !payload.startDate || Number.isNaN(startDate.getTime())) {
    throw new AppError('Company, role, and a valid start date are required.', 400)
  }
  if (endDate && (Number.isNaN(endDate.getTime()) || endDate < startDate)) {
    throw new AppError('The end date must be on or after the start date.', 400)
  }
  if (stipend !== null && (!Number.isFinite(stipend) || stipend < 0)) {
    throw new AppError('Stipend must be a non-negative number.', 400)
  }

  return {
    company,
    role,
    location: String(payload.location || '').trim(),
    startDate,
    endDate,
    isCurrent: Boolean(payload.isCurrent),
    stipend,
    hasPpo: Boolean(payload.hasPpo),
    description: String(payload.description || '').trim(),
    supervisorName: String(payload.supervisorName || '').trim(),
    supervisorFeedback: String(payload.supervisorFeedback || '').trim(),
    completionStatus: ['ongoing', 'completed', 'approved'].includes(payload.completionStatus)
      ? payload.completionStatus
      : 'ongoing'
  }
}

function validateCertificate(payload) {
  const title = String(payload.title || '').trim()
  const issuer = String(payload.issuer || '').trim()
  const issueDate = payload.issueDate ? new Date(payload.issueDate) : null

  if (!title || !issuer) {
    throw new AppError('Certificate title and issuer are required.', 400)
  }
  if (issueDate && Number.isNaN(issueDate.getTime())) {
    throw new AppError('Enter a valid issue date.', 400)
  }
  const credentialUrl = String(payload.credentialUrl || '').trim()
  if (credentialUrl) {
    let parsedUrl
    try {
      parsedUrl = new URL(credentialUrl)
    } catch {
      throw new AppError('Enter a valid credential URL.', 400)
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      throw new AppError('Credential URLs must use HTTP or HTTPS.', 400)
    }
  }

  return {
    title,
    issuer,
    issueDate,
    credentialUrl,
    credentialId: String(payload.credentialId || '').trim()
  }
}

async function findProfile(userId) {
  const profile = await StudentProfile.findOne({ user: userId })
  if (!profile) throw new AppError('Student profile not found.', 404)
  return profile
}

export async function listInternships(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      return successResponse(res, { internships: student?.internships || [] })
    }

    const profile = await findProfile(req.user._id)
    return successResponse(res, { internships: profile.internships || [] })
  } catch (err) {
    next(err)
  }
}

export async function createInternship(req, res, next) {
  try {
    const internship = validateInternship(req.body)
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      if (!student) throw new AppError('Student profile not found.', 404)
      const created = { _id: createId('internship'), ...internship }
      student.internships = [...(student.internships || []), created]
      return successResponse(res, { internship: created }, 'Internship added', 201)
    }

    const profile = await findProfile(req.user._id)
    profile.internships.push(internship)
    await profile.save()
    return successResponse(res, { internship: profile.internships[profile.internships.length - 1] }, 'Internship added', 201)
  } catch (err) {
    next(err)
  }
}

export async function updateInternship(req, res, next) {
  try {
    const updates = validateInternship(req.body)
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      const internship = student?.internships?.find((item) => item._id === req.params.id)
      if (!internship) throw new AppError('Internship not found.', 404)
      Object.assign(internship, updates)
      return successResponse(res, { internship }, 'Internship updated')
    }

    const profile = await findProfile(req.user._id)
    const internship = profile.internships.id(req.params.id)
    if (!internship) throw new AppError('Internship not found.', 404)
    Object.assign(internship, updates)
    await profile.save()
    return successResponse(res, { internship }, 'Internship updated')
  } catch (err) {
    next(err)
  }
}

export async function deleteInternship(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      if (!student) throw new AppError('Student profile not found.', 404)
      const before = (student.internships || []).length
      student.internships = (student.internships || []).filter((item) => item._id !== req.params.id)
      if (before === student.internships.length) throw new AppError('Internship not found.', 404)
      return successResponse(res, null, 'Internship deleted')
    }

    const profile = await findProfile(req.user._id)
    const internship = profile.internships.id(req.params.id)
    if (!internship) throw new AppError('Internship not found.', 404)
    internship.deleteOne()
    await profile.save()
    return successResponse(res, null, 'Internship deleted')
  } catch (err) {
    next(err)
  }
}

export async function listCertificates(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      return successResponse(res, { certificates: student?.certifications || [] })
    }

    const profile = await findProfile(req.user._id)
    return successResponse(res, { certificates: profile.certifications || [] })
  } catch (err) {
    next(err)
  }
}

export async function createCertificate(req, res, next) {
  try {
    const certificate = validateCertificate(req.body)
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      if (!student) throw new AppError('Student profile not found.', 404)
      const created = { _id: createId('certificate'), ...certificate }
      student.certifications = [...(student.certifications || []), created]
      return successResponse(res, { certificate: created }, 'Certificate added', 201)
    }

    const profile = await findProfile(req.user._id)
    profile.certifications.push(certificate)
    await profile.save()
    return successResponse(res, { certificate: profile.certifications[profile.certifications.length - 1] }, 'Certificate added', 201)
  } catch (err) {
    next(err)
  }
}

export async function updateCertificate(req, res, next) {
  try {
    const updates = validateCertificate(req.body)
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      const certificate = student?.certifications?.find((item) => item._id === req.params.id)
      if (!certificate) throw new AppError('Certificate not found.', 404)
      Object.assign(certificate, updates)
      return successResponse(res, { certificate }, 'Certificate updated')
    }

    const profile = await findProfile(req.user._id)
    const certificate = profile.certifications.id(req.params.id)
    if (!certificate) throw new AppError('Certificate not found.', 404)
    Object.assign(certificate, updates)
    await profile.save()
    return successResponse(res, { certificate }, 'Certificate updated')
  } catch (err) {
    next(err)
  }
}

export async function deleteCertificate(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = getStoredStudent(req.user._id || req.user.id)
      if (!student) throw new AppError('Student profile not found.', 404)
      const before = (student.certifications || []).length
      student.certifications = (student.certifications || []).filter((item) => item._id !== req.params.id)
      if (before === student.certifications.length) throw new AppError('Certificate not found.', 404)
      return successResponse(res, null, 'Certificate deleted')
    }

    const profile = await findProfile(req.user._id)
    const certificate = profile.certifications.id(req.params.id)
    if (!certificate) throw new AppError('Certificate not found.', 404)
    certificate.deleteOne()
    await profile.save()
    return successResponse(res, null, 'Certificate deleted')
  } catch (err) {
    next(err)
  }
}

export async function listMockInterviews(req, res, next) {
  try {
    const userId = req.user._id || req.user.id
    const pagination = parsePaginationParams(req.query, { defaultLimit: 20 })
    if (!isDatabaseConnected()) {
      const allInterviews = (store.mockInterviews || [])
        .filter((item) => (item.student?._id || item.student) === userId)
        .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt))
      const total = allInterviews.length
      return successResponse(res, {
        interviews: allInterviews.slice(pagination.skip, pagination.skip + pagination.limit),
        pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
      })
    }

    const filter = { student: userId }
    const [interviews, total] = await Promise.all([
      MockInterview.find(filter)
        .sort({ scheduledAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      MockInterview.countDocuments(filter)
    ])
    return successResponse(res, {
      interviews,
      pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
    })
  } catch (err) {
    next(err)
  }
}

export async function createMockInterview(req, res, next) {
  try {
    const { studentId, title, scheduledAt } = req.body
    const date = new Date(scheduledAt)
    if (!studentId || !String(title || '').trim() || !scheduledAt || Number.isNaN(date.getTime())) {
      throw new AppError('Student, interview title, and a valid schedule are required.', 400)
    }

    if (!isDatabaseConnected()) {
      const student = getStoredStudent(studentId)
      if (!student || student.role !== 'student') throw new AppError('Student not found.', 404)
      const interview = {
        _id: createId('mock-interview'),
        student: studentId,
        title: String(title).trim(),
        scheduledAt: date.toISOString(),
        status: 'pending',
        score: null,
        feedback: '',
        createdBy: req.user._id || req.user.id
      }
      store.mockInterviews.push(interview)
      return successResponse(res, { interview }, 'Mock interview scheduled', 201)
    }

    const student = await User.findOne({ _id: studentId, role: 'student', isActive: true }).select('_id')
    if (!student) throw new AppError('Active student not found.', 404)
    const interview = await MockInterview.create({
      student: studentId,
      title: String(title).trim(),
      scheduledAt: date,
      createdBy: req.user._id
    })
    return successResponse(res, { interview }, 'Mock interview scheduled', 201)
  } catch (err) {
    next(err)
  }
}

export async function listMockInterviewStudents(req, res, next) {
  try {
    const pagination = parsePaginationParams(req.query, { defaultLimit: 50 })
    if (!isDatabaseConnected()) {
      const allStudents = store.users
        .filter((user) => user.role === 'student' && user.isActive !== false)
        .map((user) => ({ _id: user._id || user.id, name: user.name, email: user.email }))
        .sort((left, right) => left.name.localeCompare(right.name))
      const total = allStudents.length
      return successResponse(res, {
        students: allStudents.slice(pagination.skip, pagination.skip + pagination.limit),
        pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
      })
    }

    const filter = { role: 'student', isActive: true }
    const [students, total] = await Promise.all([
      User.find(filter)
        .select('name email')
        .sort({ name: 1, _id: 1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      User.countDocuments(filter)
    ])
    return successResponse(res, {
      students,
      pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
    })
  } catch (err) {
    next(err)
  }
}

export async function listManagedMockInterviews(req, res, next) {
  try {
    const pagination = parsePaginationParams(req.query, { defaultLimit: 20 })
    if (!isDatabaseConnected()) {
      const allInterviews = (store.mockInterviews || [])
        .map((interview) => ({
          ...interview,
          student: toSafeUser(store.users.find((user) => (user._id || user.id) === (interview.student?._id || interview.student)))
        }))
        .sort((a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt))
      const total = allInterviews.length
      return successResponse(res, {
        interviews: allInterviews.slice(pagination.skip, pagination.skip + pagination.limit),
        pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
      })
    }

    const [interviews, total] = await Promise.all([
      MockInterview.find()
        .populate('student', 'name email')
        .sort({ scheduledAt: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      MockInterview.countDocuments()
    ])
    return successResponse(res, {
      interviews,
      pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
    })
  } catch (err) {
    next(err)
  }
}

export async function updateMockInterview(req, res, next) {
  try {
    const score = req.body.score === null || req.body.score === '' ? null : Number(req.body.score)
    const feedback = String(req.body.feedback || '').trim()
    const status = req.body.status || (score === null ? 'pending' : 'completed')
    if (!['pending', 'completed', 'cancelled'].includes(status)) {
      throw new AppError('Invalid mock interview status.', 400)
    }
    if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100)) {
      throw new AppError('Score must be between 0 and 100.', 400)
    }
    if (status === 'completed' && score === null) {
      throw new AppError('A score is required to complete the interview.', 400)
    }

    if (!isDatabaseConnected()) {
      const interview = (store.mockInterviews || []).find((item) => item._id === req.params.id)
      if (!interview) throw new AppError('Mock interview not found.', 404)
      Object.assign(interview, { status, score, feedback })
      return successResponse(res, { interview }, 'Mock interview updated')
    }

    const interview = await MockInterview.findById(req.params.id)
    if (!interview) throw new AppError('Mock interview not found.', 404)
    Object.assign(interview, { status, score, feedback })
    await interview.save()
    return successResponse(res, { interview }, 'Mock interview updated')
  } catch (err) {
    next(err)
  }
}
