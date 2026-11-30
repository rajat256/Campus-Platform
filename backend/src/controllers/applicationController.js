import Application from '../models/Application.js'
import PlacementDrive from '../models/PlacementDrive.js'
import StudentProfile from '../models/StudentProfile.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { notifyAndEmit } from '../services/notificationService.js'
import { createAuditLog } from '../middleware/audit.js'
import { generateCSV, sendCSVResponse } from '../utils/exportHelper.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { parseQueryValue } from '../utils/query.js'

export async function getApplications(req, res, next) {
  try {
    const driveId = parseQueryValue(req.query.driveId, { field: 'driveId' })
    const status = parseQueryValue(req.query.status, { field: 'status' })
    const { page, limit, skip } = parsePaginationParams(req.query)

    if (!isDatabaseConnected()) {
      let filtered = store.applications
      if (driveId) filtered = filtered.filter((a) => (a.drive?._id || a.drive?.id || a.drive) === driveId)
      if (status) filtered = filtered.filter((a) => a.status === status)
      filtered.sort((left, right) => new Date(right.appliedAt || 0) - new Date(left.appliedAt || 0))
      const total = filtered.length
      return paginatedResponse(res, filtered.slice(skip, skip + limit), page, limit, total)
    }

    const filter = {}
    if (driveId) filter.drive = driveId
    if (status) filter.status = status

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate('student', 'name email phone avatarUrl')
        .populate({
          path: 'drive',
          select: 'title company deadline status employmentType ctc',
          populate: { path: 'company', select: 'name logo' }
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

export async function getApplicationById(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const app = store.applications.find((a) => (a._id || a.id) === req.params.id)
      if (!app) throw new AppError('Application not found.', 404)
      return successResponse(res, { application: app, studentProfile: app.student })
    }

    const application = await Application.findById(req.params.id)
      .populate('student', 'name email phone avatarUrl')
      .populate({
        path: 'drive',
        populate: [
          { path: 'company', select: 'name logo website industry' },
          { path: 'eligibility.departments', select: 'name code' }
        ]
      })
      .populate('statusHistory.updatedBy', 'name role')

    if (!application) {
      throw new AppError('Application not found.', 404)
    }

    const studentProfile = await StudentProfile.findOne({ user: application.student._id })
      .populate('department', 'name code')

    return successResponse(res, { application, studentProfile })
  } catch (err) {
    next(err)
  }
}

export async function updateApplicationStatus(req, res, next) {
  try {
    const { status, remarks, rejectionReason } = req.body
    if (!status) {
      throw new AppError('New status is required.', 400)
    }

    if (!isDatabaseConnected()) {
      const app = store.applications.find((a) => (a._id || a.id) === req.params.id)
      if (!app) throw new AppError('Application not found.', 404)
      app.status = status
      if (rejectionReason) app.rejectionReason = rejectionReason
      if (!app.statusHistory) app.statusHistory = []
      app.statusHistory.push({
        status,
        remarks: remarks || `Status changed to ${status}`,
        timestamp: new Date().toISOString()
      })
      return successResponse(res, { application: app }, 'Application status updated successfully')
    }

    const application = await Application.findById(req.params.id)
      .populate('drive', 'title company')
      .populate('student', 'name email')

    if (!application) {
      throw new AppError('Application not found.', 404)
    }

    application.status = status
    if (rejectionReason) application.rejectionReason = rejectionReason

    application.statusHistory.push({
      status,
      updatedBy: req.user._id,
      remarks: remarks || `Status changed to ${status}.`,
      timestamp: new Date()
    })

    await application.save()

    return successResponse(res, { application }, 'Application status updated successfully')
  } catch (err) {
    next(err)
  }
}

export async function bulkShortlist(req, res, next) {
  try {
    const { applicationIds, remarks } = req.body

    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      throw new AppError('An array of application IDs is required.', 400)
    }

    if (!isDatabaseConnected()) {
      let count = 0
      store.applications.forEach((a) => {
        if (applicationIds.includes(a._id || a.id)) {
          a.status = 'shortlisted'
          if (!a.statusHistory) a.statusHistory = []
          a.statusHistory.push({ status: 'shortlisted', remarks: remarks || 'Bulk shortlisted', timestamp: new Date().toISOString() })
          count++
        }
      })
      return successResponse(res, { count, applicationIds }, `${count} candidate(s) shortlisted.`)
    }

    const applications = await Application.find({
      _id: { $in: applicationIds }
    }).populate('drive', 'title')

    for (const app of applications) {
      app.status = 'shortlisted'
      app.statusHistory.push({
        status: 'shortlisted',
        updatedBy: req.user._id,
        remarks: remarks || 'Bulk shortlisted by placement officer.',
        timestamp: new Date()
      })
      await app.save()
    }

    return successResponse(res, { count: applications.length, applicationIds }, `${applications.length} candidate(s) shortlisted.`)
  } catch (err) {
    next(err)
  }
}

export async function exportApplicationsCSV(req, res, next) {
  try {
    const apps = isDatabaseConnected()
      ? await Application.find().populate('student', 'name email phone').populate('drive', 'title company')
      : store.applications

    const fields = [
      { label: 'Student Name', key: 'student.name' },
      { label: 'Student Email', key: 'student.email' },
      { label: 'Job Title', key: 'drive.title' },
      { label: 'Status', key: 'status' },
      { label: 'Applied Date', key: 'appliedAt' }
    ]

    const csv = generateCSV(apps, fields)
    return sendCSVResponse(res, csv, `applications-export.csv`)
  } catch (err) {
    next(err)
  }
}

export default {
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  bulkShortlist,
  exportApplicationsCSV
}
