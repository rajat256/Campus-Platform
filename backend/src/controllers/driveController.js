import PlacementDrive from '../models/PlacementDrive.js'
import Company from '../models/Company.js'
import StudentProfile from '../models/StudentProfile.js'
import Application from '../models/Application.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { checkEligibility } from '../services/eligibilityEngine.js'
import { createBulkNotifications } from '../services/notificationService.js'
import { createAuditLog } from '../middleware/audit.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { escapeRegex, parseQueryValue, parseSearchTerm } from '../utils/query.js'

function pickFields(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    fields
      .filter((field) => Object.hasOwn(value, field))
      .map((field) => [field, value[field]])
  )
}

function sanitizeDriveUpdates(payload) {
  const updates = pickFields(payload, [
    'company',
    'title',
    'description',
    'employmentType',
    'jobLocation',
    'deadline',
    'driveDate',
    'ctc',
    'eligibility',
    'selectionProcess'
  ])
  if (updates.ctc) {
    updates.ctc = pickFields(updates.ctc, ['minLpa', 'maxLpa', 'stipendPerMonth', 'breakdownText'])
  }
  if (updates.eligibility) {
    updates.eligibility = pickFields(updates.eligibility, [
      'minimumCgpa',
      'maximumBacklogs',
      'allowedBranches',
      'departments',
      'graduationBatches',
      'requiredSkills',
      'additionalCriteria'
    ])
  }
  if (updates.selectionProcess) {
    updates.selectionProcess = updates.selectionProcess.map((step) =>
      pickFields(step, ['stepNumber', 'name', 'description'])
    )
  }
  return updates
}

export async function getDrives(req, res, next) {
  try {
    const search = parseSearchTerm(req.query.search)
    const { page, limit, skip } = parsePaginationParams(req.query)
    const status = parseQueryValue(req.query.status, { field: 'status' })
    const companyId = parseQueryValue(req.query.companyId, { field: 'companyId' })
    const employmentType = parseQueryValue(req.query.employmentType, { field: 'employmentType' })

    if (!isDatabaseConnected()) {
      let filtered = store.drives.filter((drive) => !drive.archivedAt)
      if (req.user?.role === 'student') {
        filtered = filtered.filter((d) => ['published', 'open'].includes(d.status))
      } else if (status) {
        filtered = filtered.filter((d) => d.status === status)
      }
      if (search) {
        const searchTerm = search.toLowerCase()
        filtered = filtered.filter((d) =>
          `${d.title} ${d.company?.name || ''}`.toLowerCase().includes(searchTerm)
        )
      }
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      const total = filtered.length
      return paginatedResponse(res, filtered.slice(skip, skip + limit), page, limit, total)
    }

    const filter = { archivedAt: null }
    if (req.user.role === 'student') {
      filter.status = { $in: ['published', 'open'] }
    } else if (status) {
      filter.status = status
    }

    if (companyId) filter.company = companyId
    if (employmentType) filter.employmentType = employmentType

    if (search) {
      filter.$or = [
        { title: { $regex: escapeRegex(search), $options: 'i' } },
        { jobLocation: { $regex: escapeRegex(search), $options: 'i' } }
      ]
    }

    const [drives, total] = await Promise.all([
      PlacementDrive.find(filter)
        .populate('company', 'name logo industry website tier')
        .populate('eligibility.departments', 'name code')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      PlacementDrive.countDocuments(filter)
    ])

    const driveIds = drives.map((d) => d._id)
    const counts = await Application.aggregate([
      { $match: { drive: { $in: driveIds } } },
      { $group: { _id: '$drive', total: { $sum: 1 } } }
    ])
    const countMap = new Map()
    counts.forEach((c) => countMap.set(c._id.toString(), c.total))

    const enriched = drives.map((d) => ({
      ...d,
      applicantsCount: countMap.get(d._id.toString()) || 0
    }))

    return paginatedResponse(res, enriched, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function getDriveById(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (!drive || drive.archivedAt) throw new AppError('Placement drive not found.', 404)
      return successResponse(res, { drive, applicantsCount: drive.applicantsCount || 0 })
    }

    const drive = await PlacementDrive.findOne({ _id: req.params.id, archivedAt: null })
      .populate('company', 'name description logo industry website tier headquarters')
      .populate('eligibility.departments', 'name code')
      .populate('createdBy', 'name email')

    if (!drive) {
      throw new AppError('Placement drive not found.', 404)
    }

    const applicantsCount = await Application.countDocuments({ drive: drive._id })
    return successResponse(res, { drive, applicantsCount })
  } catch (err) {
    next(err)
  }
}

export async function createDrive(req, res, next) {
  try {
    const {
      company,
      title,
      description,
      employmentType,
      jobLocation,
      deadline
    } = req.body
    const { ctc, eligibility, selectionProcess } = sanitizeDriveUpdates(req.body)

    if (!isDatabaseConnected()) {
      const newDrive = {
        _id: createId('drive'),
        id: createId('drive'),
        company: store.companies.find((c) => (c._id || c.id) === company) || { name: 'Partner Company' },
        title: title.trim(),
        description: description || 'Placement drive',
        employmentType: employmentType || 'Full-time',
        jobLocation: jobLocation || 'Bengaluru · Hybrid',
        ctc: ctc || { minLpa: 10, maxLpa: 14 },
        deadline: new Date(deadline).toISOString(),
        eligibility: eligibility || { minimumCgpa: 7, maximumBacklogs: 0 },
        selectionProcess: selectionProcess || [],
        status: 'published',
        applicantsCount: 0
      }
      store.drives.unshift(newDrive)
      return successResponse(res, { drive: newDrive }, 'Placement drive created successfully', 201)
    }

    const comp = await Company.findById(company)
    if (!comp) {
      throw new AppError('Company not found.', 400)
    }

    const drive = await PlacementDrive.create({
      company,
      title: title.trim(),
      description,
      employmentType: employmentType || 'Full-time',
      jobLocation: jobLocation || 'Multiple Locations',
      ctc: ctc || { minLpa: 0, maxLpa: 0, stipendPerMonth: 0, breakdownText: '' },
      applicationStartDate: new Date(),
      deadline: new Date(deadline),
      eligibility: {
        minimumCgpa: Number(eligibility?.minimumCgpa ?? 6.0),
        maximumBacklogs: Number(eligibility?.maximumBacklogs ?? 0),
        allowedBranches: eligibility?.allowedBranches || [],
        departments: eligibility?.departments || [],
        graduationBatches: eligibility?.graduationBatches || [],
        requiredSkills: eligibility?.requiredSkills || [],
        additionalCriteria: eligibility?.additionalCriteria || ''
      },
      selectionProcess: selectionProcess || [],
      status: 'published',
      createdBy: req.user._id,
      publishedAt: new Date()
    })

    return successResponse(res, { drive }, 'Placement drive created successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function updateDrive(req, res, next) {
  try {
    const updates = sanitizeDriveUpdates(req.body)
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (!drive) throw new AppError('Placement drive not found.', 404)
      Object.assign(drive, updates)
      return successResponse(res, { drive }, 'Drive updated successfully')
    }

    const drive = await PlacementDrive.findById(req.params.id)
    if (!drive) throw new AppError('Placement drive not found.', 404)
    Object.assign(drive, updates)
    await drive.save()

    return successResponse(res, { drive }, 'Drive updated successfully')
  } catch (err) {
    next(err)
  }
}

export async function publishDrive(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (drive) drive.status = 'published'
      return successResponse(res, { drive }, 'Placement drive published successfully')
    }

    const drive = await PlacementDrive.findById(req.params.id)
    if (!drive) throw new AppError('Placement drive not found.', 404)
    drive.status = 'published'
    drive.publishedAt = new Date()
    await drive.save()

    return successResponse(res, { drive }, 'Placement drive published successfully')
  } catch (err) {
    next(err)
  }
}

export async function closeDrive(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (drive) drive.status = 'closed'
      return successResponse(res, { drive }, 'Placement drive closed successfully')
    }

    const drive = await PlacementDrive.findById(req.params.id)
    if (!drive) throw new AppError('Placement drive not found.', 404)

    drive.status = 'closed'
    drive.closedAt = new Date()
    await drive.save()

    return successResponse(res, { drive }, 'Placement drive closed successfully')
  } catch (err) {
    next(err)
  }
}

export async function archiveDrive(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((item) => (item._id || item.id) === req.params.id)
      if (!drive || drive.archivedAt) throw new AppError('Placement drive not found.', 404)
      drive.archivedAt = new Date().toISOString()
      drive.status = 'cancelled'
      return successResponse(res, null, 'Placement drive removed')
    }

    const drive = await PlacementDrive.findOne({ _id: req.params.id, archivedAt: null })
    if (!drive) throw new AppError('Placement drive not found.', 404)
    drive.archivedAt = new Date()
    drive.status = 'cancelled'
    await drive.save()

    return successResponse(res, null, 'Placement drive removed')
  } catch (err) {
    next(err)
  }
}

export async function cancelDrive(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (drive) drive.status = 'cancelled'
      return successResponse(res, { drive }, 'Placement drive cancelled')
    }

    const drive = await PlacementDrive.findById(req.params.id)
    if (!drive) throw new AppError('Placement drive not found.', 404)
    drive.status = 'cancelled'
    await drive.save()

    return successResponse(res, { drive }, 'Placement drive cancelled')
  } catch (err) {
    next(err)
  }
}

export async function getEligibleStudents(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const drive = store.drives.find((d) => (d._id || d.id) === req.params.id)
      if (!drive || drive.archivedAt) throw new AppError('Placement drive not found.', 404)
      return successResponse(res, {
        eligibleCount: store.users.filter((u) => u.role === 'student').length,
        ineligibleCount: 0,
        eligible: store.users.filter((u) => u.role === 'student')
      })
    }

    const drive = await PlacementDrive.findOne({ _id: req.params.id, archivedAt: null })
    if (!drive) throw new AppError('Placement drive not found.', 404)

    const profiles = await StudentProfile.find()
      .populate('user', 'name email phone avatarUrl')
      .populate('department', 'name code')
    const eligible = []
    const ineligible = []

    for (const p of profiles) {
      const { isEligible, reasons } = checkEligibility(p, drive)
      if (isEligible) eligible.push(p)
      else ineligible.push({ profile: p, reasons })
    }

    return successResponse(res, {
      eligibleCount: eligible.length,
      ineligibleCount: ineligible.length,
      eligible,
      ineligible
    })
  } catch (err) {
    next(err)
  }
}

export default {
  getDrives,
  getDriveById,
  createDrive,
  updateDrive,
  publishDrive,
  closeDrive,
  archiveDrive,
  cancelDrive,
  getEligibleStudents
}
