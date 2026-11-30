import { Router } from 'express'
import { body } from 'express-validator'
import {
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
} from '../controllers/adminController.js'
import {
  getOfficerDashboardStats,
  getDepartmentWiseStats,
  getMonthlyPlacementTrends,
  getSkillDemandStats,
  getCompanyConversionStats,
  getSemesterStats,
  getOfficerDashboardStatsFromStore,
  getDepartmentWiseStatsFromStore,
  getMonthlyPlacementTrendsFromStore
} from '../services/analyticsService.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'
import { successResponse } from '../utils/apiResponse.js'

const router = Router()

router.use(requireAuth)

// Department-wise & Monthly Analytics (accessible to officers & admins)
router.get('/analytics/officer-stats', requireRole('placement_officer', 'admin'), async (_req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return successResponse(res, { stats: getOfficerDashboardStatsFromStore(store) })
    }
    const stats = await getOfficerDashboardStats()
    return successResponse(res, { stats })
  } catch (err) {
    next(err)
  }
})

router.get('/analytics/department-stats', requireRole('placement_officer', 'admin'), async (_req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      return successResponse(res, { departmentStats: getDepartmentWiseStatsFromStore(store) })
    }
    const departmentStats = await getDepartmentWiseStats()
    return successResponse(res, { departmentStats })
  } catch (err) {
    next(err)
  }
})

router.get('/analytics/monthly-trends', requireRole('placement_officer', 'admin'), async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) {
      const year = req.query.year ? parseInt(req.query.year, 10) : undefined
      return successResponse(res, {
        trends: getMonthlyPlacementTrendsFromStore(store.applications, year)
      })
    }
    const year = req.query.year ? parseInt(req.query.year, 10) : undefined
    const trends = await getMonthlyPlacementTrends(year)
    return successResponse(res, { trends })
  } catch (err) {
    next(err)
  }
})

router.get('/analytics/skill-demand', requireRole('placement_officer', 'recruiter', 'faculty_mentor', 'admin'), async (_req, res, next) => {
  try {
    const skillDemand = isDatabaseConnected() ? await getSkillDemandStats() : []
    return successResponse(res, { skillDemand })
  } catch (err) { next(err) }
})

router.get('/analytics/company-conversion', requireRole('placement_officer', 'recruiter', 'admin'), async (_req, res, next) => {
  try {
    const companyConversion = isDatabaseConnected() ? await getCompanyConversionStats() : []
    return successResponse(res, { companyConversion })
  } catch (err) { next(err) }
})

router.get('/analytics/semester-stats', requireRole('placement_officer', 'faculty_mentor', 'admin'), async (_req, res, next) => {
  try {
    const semesterStats = isDatabaseConnected() ? await getSemesterStats() : []
    return successResponse(res, { semesterStats })
  } catch (err) { next(err) }
})

// Strict admin-only operations
router.use(requireRole('admin'))

router.get('/dashboard', getDashboard)
router.get('/users', getUsers)
router.patch(
  '/users/:id/status',
  allowOnlyBodyFields(['isActive']),
  [
    body('isActive').isBoolean({ strict: true }).withMessage('isActive must be a boolean'),
    validateRequest
  ],
  updateUserStatus
)
router.patch(
  '/students/:id/verify',
  allowOnlyBodyFields(['isVerified']),
  [
    body('isVerified').custom((value) => value === true).withMessage('isVerified must be true'),
    validateRequest
  ],
  verifyStudentAcademic
)

router.post(
  '/users/officers',
  allowOnlyBodyFields(['name', 'email', 'password', 'phone']),
  [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
    body('email').isString().isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isString().bail().isLength({ min: 8, max: 128 })
      .bail()
      .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
      .withMessage('Password cannot exceed 72 UTF-8 bytes'),
    body('phone').optional().isString().isLength({ max: 40 }).withMessage('Phone cannot exceed 40 characters'),
    validateRequest
  ],
  createOfficerAccount
)
router.post(
  '/users/staff',
  allowOnlyBodyFields(['name', 'email', 'password', 'phone', 'role']),
  [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
    body('email').isString().isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isString().bail().isLength({ min: 8, max: 128 })
      .bail()
      .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
      .withMessage('Password cannot exceed 72 UTF-8 bytes'),
    body('role').isIn(['placement_officer', 'faculty_mentor', 'recruiter']).withMessage('Invalid staff role'),
    body('phone').optional().isString().isLength({ max: 40 }).withMessage('Phone cannot exceed 40 characters'),
    validateRequest
  ],
  createStaffAccount
)
router.patch(
  '/mentors/assign',
  allowOnlyBodyFields(['studentProfileId', 'mentorId']),
  [
    body('studentProfileId').isString().trim().notEmpty().withMessage('Student profile ID is required'),
    body('mentorId').isString().trim().notEmpty().withMessage('Mentor ID is required'),
    validateRequest
  ],
  assignMentor
)

router.get('/departments', getDepartments)
router.post(
  '/departments',
  allowOnlyBodyFields(['name', 'code', 'description']),
  [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Department name must be between 2 and 120 characters'),
    body('code').isString().trim().matches(/^[A-Za-z0-9_-]{2,12}$/).withMessage('Department code must contain 2 to 12 letters, numbers, underscores, or hyphens'),
    body('description').optional().isString().isLength({ max: 500 }).withMessage('Department description cannot exceed 500 characters'),
    validateRequest
  ],
  createDepartment
)

router.get('/audit-logs', getAuditLogs)

export default router
