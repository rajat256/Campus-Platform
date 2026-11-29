import User from '../models/User.js'
import Application from '../models/Application.js'
import PlacementDrive from '../models/PlacementDrive.js'
import Company from '../models/Company.js'
import StudentProfile from '../models/StudentProfile.js'
import Department from '../models/Department.js'

function getId(value) {
  return value && typeof value === 'object' ? value._id || value.id : value
}

function getApplicationDrive(application, drives = []) {
  if (application.drive && typeof application.drive === 'object') return application.drive
  const driveId = getId(application.drive)
  return drives.find((drive) => getId(drive) === driveId)
}

function getPackageLpa(drive) {
  const value = Number(drive?.ctc?.maxLpa ?? drive?.ctc?.minLpa)
  return Number.isFinite(value) && value > 0 ? value : null
}

function getApplicationStatusCounts(applications) {
  return applications.reduce((counts, application) => {
    counts[application.status] = (counts[application.status] || 0) + 1
    return counts
  }, {})
}

export function getOfficerDashboardStatsFromStore(data) {
  const students = data.users.filter((user) => user.role === 'student' && user.isActive !== false)
  const companies = data.companies.filter((company) => company.isActive !== false)
  const drives = data.drives.filter((drive) => !drive.archivedAt)
  const activeDrives = drives.filter((drive) => ['published', 'open'].includes(drive.status))
  const selectedApplications = data.applications.filter((application) => application.status === 'selected')
  const selectedStudentIds = new Set(
    selectedApplications.map((application) => getId(application.student)).filter(Boolean)
  )
  const offerPackages = selectedApplications
    .map((application) => getPackageLpa(getApplicationDrive(application, drives)))
    .filter((value) => value !== null)
  const now = Date.now()

  return {
    totalStudents: students.length,
    totalCompanies: companies.length,
    totalDrives: drives.length,
    totalApplications: data.applications.length,
    selectedOffers: selectedApplications.length,
    selectedStudents: selectedStudentIds.size,
    placementPercentage: students.length > 0
      ? Math.round((selectedStudentIds.size / students.length) * 100)
      : 0,
    activeDrives: activeDrives.length,
    averagePackageLpa: offerPackages.length
      ? offerPackages.reduce((total, value) => total + value, 0) / offerPackages.length
      : 0,
    highestPackageLpa: offerPackages.length ? Math.max(...offerPackages) : 0,
    applicationStatusCounts: getApplicationStatusCounts(data.applications),
    upcomingDeadlines: activeDrives
      .filter((drive) => new Date(drive.deadline).getTime() >= now)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5)
  }
}

export function getDepartmentWiseStatsFromStore(data) {
  return data.departments
    .filter((department) => department.isActive !== false)
    .map((department) => {
      const departmentStudents = data.users.filter((user) => {
        if (user.role !== 'student' || user.isActive === false) return false
        const userDepartment = user.department
        const userDepartmentId = getId(userDepartment)
        const userDepartmentRecord = data.departments.find((item) => getId(item) === userDepartmentId)
        return userDepartmentId === getId(department) ||
          userDepartment?.code === department.code ||
          userDepartmentRecord?.code === department.code ||
          user.branch === department.name
      })
      const departmentStudentIds = new Set(departmentStudents.map(getId))
      const departmentApplications = data.applications.filter((application) => {
        const studentId = getId(application.student)
        const student = data.users.find((user) => getId(user) === studentId)
        const code = student?.department?.code ||
          data.departments.find((item) => getId(item) === getId(student?.department))?.code ||
          application.profileSnapshot?.departmentCode
        return departmentStudentIds.has(studentId) || code === department.code
      })
      const placedStudents = new Set(
        departmentApplications
          .filter((application) => application.status === 'selected')
          .map((application) => getId(application.student))
          .filter(Boolean)
      )

      return {
        department: department.name,
        code: department.code,
        registeredStudents: departmentStudents.length,
        totalApplications: departmentApplications.length,
        placedStudents: placedStudents.size,
        placementRate: departmentStudents.length > 0
          ? Math.round((placedStudents.size / departmentStudents.length) * 100)
          : 0
      }
    })
}

export function getMonthlyPlacementTrendsFromStore(applications, year = new Date().getFullYear()) {
  const monthlyCounts = Array.from({ length: 12 }, () => ({ totalApplications: 0, selected: 0 }))

  applications.forEach((application) => {
    const appliedAt = new Date(application.appliedAt || application.createdAt)
    if (Number.isNaN(appliedAt.getTime()) || appliedAt.getUTCFullYear() !== year) return
    const month = monthlyCounts[appliedAt.getUTCMonth()]
    month.totalApplications += 1
    if (application.status === 'selected') month.selected += 1
  })

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((month, index) => ({ month, ...monthlyCounts[index] }))
}

export async function getOfficerDashboardStats() {
  const [
    totalStudents,
    totalCompanies,
    totalDrives,
    totalApplications,
    selectedOffers,
    selectedStudentIds,
    activeDrives,
    upcomingDeadlines,
    statusCounts,
    selectedApplications
  ] = await Promise.all([
    User.countDocuments({ role: 'student', isActive: true }),
    Company.countDocuments({ isActive: true }),
    PlacementDrive.countDocuments({ archivedAt: null }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'selected' }),
    Application.distinct('student', { status: 'selected' }),
    PlacementDrive.countDocuments({ status: { $in: ['published', 'open'] }, archivedAt: null }),
    PlacementDrive.find({
      status: { $in: ['published', 'open'] },
      archivedAt: null,
      deadline: { $gte: new Date() }
    })
      .sort({ deadline: 1 })
      .limit(5)
      .populate('company', 'name logo'),
    Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]),
    Application.find({ status: 'selected' }).select('drive').populate({ path: 'drive', select: 'ctc' })
  ])

  const placementRate = totalStudents > 0
    ? Math.round((selectedStudentIds.length / totalStudents) * 100)
    : 0
  const offerPackages = selectedApplications
    .map((application) => getPackageLpa(application.drive))
    .filter((value) => value !== null)

  return {
    totalStudents,
    totalCompanies,
    totalDrives,
    totalApplications,
    selectedOffers,
    selectedStudents: selectedStudentIds.length,
    placementPercentage: placementRate,
    activeDrives,
    averagePackageLpa: offerPackages.length
      ? offerPackages.reduce((total, value) => total + value, 0) / offerPackages.length
      : 0,
    highestPackageLpa: offerPackages.length ? Math.max(...offerPackages) : 0,
    applicationStatusCounts: Object.fromEntries(statusCounts.map(({ _id, count }) => [_id, count])),
    upcomingDeadlines
  }
}

export async function getDepartmentWiseStats() {
  const departments = await Department.find({ isActive: true })

  const stats = await Promise.all(
    departments.map(async (dept) => {
      const studentProfiles = await StudentProfile.find({ department: dept._id }).select('user')
      const studentUserIds = studentProfiles.map(sp => sp.user)

      const [totalApps, selectedStudents, registered] = await Promise.all([
        Application.countDocuments({ student: { $in: studentUserIds } }),
        Application.distinct('student', { student: { $in: studentUserIds }, status: 'selected' }),
        studentUserIds.length
      ])

      return {
        department: dept.name,
        code: dept.code,
        registeredStudents: registered,
        totalApplications: totalApps,
        placedStudents: selectedStudents.length,
        placementRate: registered > 0 ? Math.round((selectedStudents.length / registered) * 100) : 0
      }
    })
  )

  return stats
}

export async function getMonthlyPlacementTrends(year = new Date().getFullYear()) {
  const startDate = new Date(`${year}-01-01T00:00:00.000Z`)
  const endDate = new Date(`${year}-12-31T23:59:59.999Z`)

  const monthlyCounts = await Application.aggregate([
    {
      $match: {
        appliedAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: { $month: '$appliedAt' },
        total: { $sum: 1 },
        selected: {
          $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] }
        }
      }
    },
    { $sort: { _id: 1 } }
  ])

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const trends = months.map((month, idx) => {
    const found = monthlyCounts.find(m => m._id === idx + 1)
    return {
      month,
      totalApplications: found ? found.total : 0,
      selected: found ? found.selected : 0
    }
  })

  return trends
}

export async function getSkillDemandStats() {
  const drives = await PlacementDrive.find({ status: { $ne: 'cancelled' } }).select('eligibility.requiredSkills')
  const demand = new Map()
  drives.forEach(drive => {
    ;(drive.eligibility?.requiredSkills || []).forEach(skill => {
      const normalized = String(skill).trim()
      if (normalized) demand.set(normalized, (demand.get(normalized) || 0) + 1)
    })
  })
  return [...demand.entries()]
    .map(([skill, demandCount]) => ({ skill, demandCount }))
    .sort((a, b) => b.demandCount - a.demandCount)
    .slice(0, 20)
}

export async function getCompanyConversionStats() {
  const stats = await Application.aggregate([
    { $group: { _id: '$drive', applications: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } }, withdrawn: { $sum: { $cond: [{ $eq: ['$status', 'withdrawn'] }, 1, 0] } } } }
  ])
  const driveIds = stats.map(item => item._id)
  const drives = await PlacementDrive.find({ _id: { $in: driveIds } }).populate('company', 'name')
  const byDrive = new Map(drives.map(drive => [drive._id.toString(), drive]))
  return stats.map(item => {
    const drive = byDrive.get(item._id.toString())
    return {
      company: drive?.company?.name || 'Unknown',
      drive: drive?.title || 'Unknown',
      applications: item.applications,
      selected: item.selected,
      withdrawn: item.withdrawn,
      conversionRate: item.applications ? Math.round((item.selected / item.applications) * 100) : 0
    }
  }).sort((a, b) => b.applications - a.applications)
}

export async function getSemesterStats() {
  const profiles = await StudentProfile.find({}).select('currentSemester user')
  const semesters = new Map()
  for (const profile of profiles) {
    const semester = profile.currentSemester || 0
    if (!semester) continue
    if (!semesters.has(semester)) semesters.set(semester, { semester, students: 0, placed: 0 })
    semesters.get(semester).students += 1
  }
  for (const [, row] of semesters) {
    row.placed = await Application.countDocuments({ student: { $in: profiles.filter(p => p.currentSemester === row.semester).map(p => p.user) }, status: 'selected' })
  }
  return [...semesters.values()].sort((a, b) => a.semester - b.semester)
}

export async function getAdminDashboardStats() {
  const [
    totalUsers,
    totalStudents,
    totalOfficers,
    totalAdmins,
    activeUsers,
    inactiveUsers,
    totalDepartments,
    totalCompanies
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'placement_officer' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    Department.countDocuments({ isActive: true }),
    Company.countDocuments({ isActive: true })
  ])

  return {
    totalUsers,
    totalStudents,
    totalOfficers,
    totalAdmins,
    activeUsers,
    inactiveUsers,
    totalDepartments,
    totalCompanies
  }
}

export default {
  getOfficerDashboardStats,
  getDepartmentWiseStats,
  getMonthlyPlacementTrends,
  getSkillDemandStats,
  getCompanyConversionStats,
  getSemesterStats,
  getAdminDashboardStats
}
