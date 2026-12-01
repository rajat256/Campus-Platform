import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Department from '../models/Department.js'
import StudentProfile from '../models/StudentProfile.js'
import AuditLog from '../models/AuditLog.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { getAdminDashboardStats } from '../services/analyticsService.js'
import { AppError, parsePaginationParams, successResponse, paginatedResponse } from '../utils/apiResponse.js'
import { escapeRegex, parseQueryValue, parseSearchTerm } from '../utils/query.js'
import { toSafeUser } from '../utils/safeUser.js'

export async function getDashboard(_req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      return successResponse(res, {
        stats: {
          totalUsers: store.users.length,
          totalStudents: store.users.filter((u) => u.role === 'student').length,
          totalOfficers: store.users.filter((u) => u.role === 'placement_officer').length,
          totalAdmins: store.users.filter((u) => u.role === 'admin').length,
          activeUsers: store.users.length,
          inactiveUsers: 0,
          totalDepartments: store.departments.length,
          totalCompanies: store.companies.length
        }
      })
    }

    const stats = await getAdminDashboardStats()
    return successResponse(res, { stats })
  } catch (err) {
    next(err)
  }
}

export async function getUsers(req, res, next) {
  try {
    const role = parseQueryValue(req.query.role, { field: 'role' })
    const search = parseSearchTerm(req.query.search)
    const { page, limit, skip } = parsePaginationParams(req.query)

    if (!isDatabaseConnected()) {
      let filtered = store.users.map((u) => {
        const safe = toSafeUser(u)
        if (safe.role === 'student') {
          safe.profile = {
            _id: safe.profile?._id || safe._id || safe.id,
            rollNumber: safe.profile?.rollNumber ?? safe.rollNumber,
            collegeName: safe.profile?.collegeName ?? safe.collegeName,
            department: safe.profile?.department ?? safe.department,
            branch: safe.profile?.branch ?? safe.branch,
            graduationBatch: safe.profile?.graduationBatch ?? safe.graduationBatch,
            currentSemester: safe.profile?.currentSemester ?? safe.currentSemester,
            cgpa: safe.profile?.cgpa ?? safe.cgpa,
            activeBacklogs: safe.profile?.activeBacklogs ?? safe.activeBacklogs,
            historicalBacklogs: safe.profile?.historicalBacklogs ?? safe.historicalBacklogs,
            isAcademicVerified: safe.profile?.isAcademicVerified ?? safe.isAcademicVerified,
            ...safe.profile
          }
        }
        return safe
      })
      if (role) filtered = filtered.filter((u) => u.role === role)
      if (search) filtered = filtered.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
      filtered.sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
      const total = filtered.length
      return paginatedResponse(res, filtered.slice(skip, skip + limit), page, limit, total)
    }

    const filter = {}
    if (role) filter.role = role
    if (search) {
      filter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { email: { $regex: escapeRegex(search), $options: 'i' } }
      ]
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter)
    ])

    const studentIds = users.filter((user) => user.role === 'student').map((user) => user._id)
    const profiles = studentIds.length
      ? await StudentProfile.find({ user: { $in: studentIds } })
        .select('user rollNumber collegeName department branch graduationBatch currentSemester cgpa activeBacklogs historicalBacklogs isAcademicVerified verifiedAt')
        .populate('department', 'name code')
        .lean()
      : []
    const profileByUserId = new Map(profiles.map((profile) => [profile.user.toString(), profile]))
    const usersWithProfiles = users.map((user) => ({
      ...toSafeUser(user),
      profile: profileByUserId.get(user._id.toString()) || null
    }))

    return paginatedResponse(res, usersWithProfiles, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { isActive } = req.body

    if (!isDatabaseConnected()) {
      const user = store.users.find((u) => (u._id || u.id) === req.params.id)
      if (user) user.isActive = Boolean(isActive)
      return successResponse(res, { user: toSafeUser(user) }, 'User status updated')
    }

    const user = await User.findById(req.params.id)
    if (!user) throw new AppError('User not found.', 404)
    user.isActive = Boolean(isActive)
    await user.save()

    return successResponse(res, { user: toSafeUser(user) }, `User account ${user.isActive ? 'activated' : 'deactivated'}.`)
  } catch (err) {
    next(err)
  }
}

export async function verifyStudentAcademic(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const student = store.users.find((user) => (user._id || user.id) === req.params.id)
      if (!student) throw new AppError('Student not found.', 404)
      if (student.role !== 'student') throw new AppError('Only student academic records can be verified.', 400)

      student.isAcademicVerified = true
      student.verifiedBy = req.user?._id || req.user?.id
      student.verifiedAt = new Date().toISOString()
      student.profile = {
        ...student.profile,
        _id: student.profile?._id || student._id || student.id,
        cgpa: student.profile?.cgpa ?? student.cgpa,
        isAcademicVerified: true
      }

      const safeStudent = toSafeUser(student)
      return successResponse(res, { user: safeStudent }, 'Student academic records verified successfully')
    }

    const student = await User.findById(req.params.id)
    if (!student) throw new AppError('Student not found.', 404)
    if (student.role !== 'student') throw new AppError('Only student academic records can be verified.', 400)

    const profile = await StudentProfile.findOne({ user: student._id })
    if (!profile) throw new AppError('Student profile not found.', 404)
    profile.isAcademicVerified = true
    profile.verifiedBy = req.user._id
    profile.verifiedAt = new Date()
    await profile.save()

    const safeStudent = toSafeUser(student)
    return successResponse(res, { user: safeStudent, profile }, 'Student academic records verified successfully')
  } catch (err) {
    next(err)
  }
}

export async function createStaffAccount(req, res, next) {
  try {
    const { name, email, password, phone, role } = req.body
    if (!['placement_officer', 'faculty_mentor', 'recruiter'].includes(role)) {
      throw new AppError('Invalid staff role.', 400)
    }
    if (!isDatabaseConnected()) {
      const existing = store.users.find(u => u.email.toLowerCase() === String(email).toLowerCase())
      if (existing) throw new AppError('A user with this email already exists.', 409)
      const passwordHash = await bcrypt.hash(password, await bcrypt.genSalt(10))
      const id = createId(role)
      const user = { _id: id, id, name: name.trim(), email: email.toLowerCase().trim(), passwordHash, role, phone: phone || '', isActive: true }
      store.users.push(user)
      const safe = toSafeUser(user)
      return successResponse(res, { user: safe }, 'Staff account provisioned successfully', 201)
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) throw new AppError('A user with this email already exists.', 409)
    const passwordHash = await bcrypt.hash(password, await bcrypt.genSalt(10))
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      phone: phone?.trim() || '',
      isActive: true,
      isEmailVerified: true
    })
    const safe = toSafeUser(user)
    return successResponse(res, { user: safe }, 'Staff account provisioned successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function assignMentor(req, res, next) {
  try {
    const { studentProfileId, mentorId } = req.body
    if (!studentProfileId || !mentorId) throw new AppError('Student profile and mentor are required.', 400)
    if (!isDatabaseConnected()) {
      const profile = store.users.find(u => (u._id || u.id) === studentProfileId)
      if (profile) profile.mentor = mentorId
      return successResponse(res, { profile: toSafeUser(profile) }, 'Mentor assigned successfully')
    }
    const mentor = await User.findOne({ _id: mentorId, role: 'faculty_mentor', isActive: true })
    if (!mentor) throw new AppError('Faculty mentor not found.', 404)
    const profile = await StudentProfile.findByIdAndUpdate(
      studentProfileId,
      { mentor: mentorId },
      { new: true, runValidators: true }
    ).populate('mentor', 'name email')
    if (!profile) throw new AppError('Student profile not found.', 404)
    return successResponse(res, { profile }, 'Mentor assigned successfully')
  } catch (err) {
    next(err)
  }
}

export async function createOfficerAccount(req, res, next) {
  try {
    const { name, email, password, phone } = req.body

    if (!isDatabaseConnected()) {
      const salt = await bcrypt.genSalt(10)
      const passwordHash = await bcrypt.hash(password, salt)
      const id = createId('officer')
      const officer = {
        _id: id,
        id,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'placement_officer',
        phone: phone || '',
        isActive: true
      }
      store.users.push(officer)
      const safe = toSafeUser(officer)
      return successResponse(res, { user: safe }, 'Officer provisioned successfully', 201)
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) throw new AppError('A user with this email already exists.', 409)

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const officer = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'placement_officer',
      phone: phone?.trim() || '',
      isActive: true,
      isEmailVerified: true
    })

    const safe = toSafeUser(officer)
    return successResponse(res, { user: safe }, 'Placement officer account provisioned successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function getDepartments(_req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      return successResponse(res, { departments: store.departments })
    }
    const departments = await Department.find().sort({ name: 1 })
    return successResponse(res, { departments })
  } catch (err) {
    next(err)
  }
}

export async function createDepartment(req, res, next) {
  try {
    const { name, code, description } = req.body

    if (!isDatabaseConnected()) {
      const dept = {
        _id: createId('dept'),
        id: createId('dept'),
        name: name.trim(),
        code: code.toUpperCase().trim(),
        description: description || '',
        isActive: true
      }
      store.departments.push(dept)
      return successResponse(res, { department: dept }, 'Department created successfully', 201)
    }

    const department = await Department.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      description: description?.trim() || '',
      isActive: true
    })

    return successResponse(res, { department }, 'Department created successfully', 201)
  } catch (err) {
    next(err)
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      return paginatedResponse(res, store.auditLogs, 1, 20, store.auditLogs.length)
    }
    const logs = await AuditLog.find().populate('performedBy', 'name email role').sort({ createdAt: -1 }).limit(20)
    return paginatedResponse(res, logs, 1, 20, logs.length)
  } catch (err) {
    next(err)
  }
}

export default {
  getDashboard,
  getUsers,
  updateUserStatus,
  verifyStudentAcademic,
  createOfficerAccount,
  createStaffAccount,
  assignMentor,
  getDepartments,
  createDepartment,
  getAuditLogs
}
