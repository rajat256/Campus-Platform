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
import { validateRequest } from '../middleware/validate.js'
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
router.patch('/users/:id/status', updateUserStatus)
router.patch('/students/:id/verify', verifyStudentAcademic)

router.post(
  '/users/officers',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    validateRequest
  ],
  createOfficerAccount
)
router.post(
  '/users/staff',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isIn(['placement_officer', 'faculty_mentor', 'recruiter']).withMessage('Invalid staff role'),
    validateRequest
  ],
  createStaffAccount
)
router.patch('/mentors/assign', assignMentor)

router.get('/departments', getDepartments)
router.post(
  '/departments',
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('code').trim().notEmpty().withMessage('Department code is required'),
    validateRequest
  ],
  createDepartment
)

router.get('/audit-logs', getAuditLogs)

export default router
