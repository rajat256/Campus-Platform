import User from '../models/User.js'
import Application from '../models/Application.js'
import PlacementDrive from '../models/PlacementDrive.js'
import Company from '../models/Company.js'
import StudentProfile from '../models/StudentProfile.js'
import Department from '../models/Department.js'

export async function getOfficerDashboardStats() {
  const [
    totalStudents,
    totalCompanies,
    totalDrives,
    totalApplications,
    selectedApplications,
    activeDrives,
    upcomingDeadlines
  ] = await Promise.all([
    User.countDocuments({ role: 'student', isActive: true }),
    Company.countDocuments({ isActive: true }),
    PlacementDrive.countDocuments({ status: { $ne: 'cancelled' } }),
    Application.countDocuments(),
    Application.countDocuments({ status: 'selected' }),
    PlacementDrive.countDocuments({ status: { $in: ['published', 'open'] } }),
    PlacementDrive.find({
      status: { $in: ['published', 'open'] },
      deadline: { $gte: new Date() }
    })
      .sort({ deadline: 1 })
      .limit(5)
      .populate('company', 'name logo')
  ])

  const placementRate = totalStudents > 0
    ? Math.round((selectedApplications / totalStudents) * 100)
    : 0

  return {
    totalStudents,
    totalCompanies,
    totalDrives,
    totalApplications,
    selectedStudents: selectedApplications,
    placementPercentage: placementRate,
    activeDrives,
    upcomingDeadlines
  }
}

export async function getDepartmentWiseStats() {
  const departments = await Department.find({ isActive: true })

  const stats = await Promise.all(
    departments.map(async (dept) => {
      const studentProfiles = await StudentProfile.find({ department: dept._id }).select('user')
      const studentUserIds = studentProfiles.map(sp => sp.user)

      const [totalApps, selectedApps, registered] = await Promise.all([
        Application.countDocuments({ student: { $in: studentUserIds } }),
        Application.countDocuments({ student: { $in: studentUserIds }, status: 'selected' }),
        studentUserIds.length
      ])

      return {
        department: dept.name,
        code: dept.code,
        registeredStudents: registered,
        totalApplications: totalApps,
        placedStudents: selectedApps,
        placementRate: registered > 0 ? Math.round((selectedApps / registered) * 100) : 0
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
