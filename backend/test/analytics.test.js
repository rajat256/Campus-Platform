import test from 'node:test'
import assert from 'node:assert/strict'
import {
  getDepartmentWiseStatsFromStore,
  getMonthlyPlacementTrendsFromStore,
  getOfficerDashboardStatsFromStore
} from '../src/services/analyticsService.js'

test('officer analytics are calculated from current students, drives, and applications', () => {
  const futureDeadline = new Date(Date.now() + 86400000).toISOString()
  const data = {
    users: [
      { _id: 'student-1', role: 'student', department: { _id: 'dept-cse', code: 'CSE' } },
      { _id: 'student-2', role: 'student', isActive: false, department: { _id: 'dept-cse', code: 'CSE' } }
    ],
    companies: [{ _id: 'company-1', isActive: true }],
    departments: [{ _id: 'dept-cse', name: 'Computer Science', code: 'CSE', isActive: true }],
    drives: [
      { _id: 'drive-1', status: 'published', deadline: futureDeadline },
      { _id: 'drive-archived', status: 'published', archivedAt: futureDeadline }
    ],
    applications: [
      {
        _id: 'application-1',
        student: { _id: 'student-1' },
        drive: { _id: 'drive-1', ctc: { maxLpa: 8 } },
        status: 'selected'
      },
      {
        _id: 'application-2',
        student: { _id: 'student-1' },
        drive: { _id: 'drive-1', ctc: { maxLpa: 8 } },
        status: 'selected'
      },
      {
        _id: 'application-3',
        student: { _id: 'student-1' },
        drive: { _id: 'drive-1' },
        status: 'under_review'
      }
    ]
  }

  const stats = getOfficerDashboardStatsFromStore(data)
  assert.equal(stats.totalStudents, 1)
  assert.equal(stats.totalDrives, 1)
  assert.equal(stats.activeDrives, 1)
  assert.equal(stats.totalApplications, 3)
  assert.equal(stats.selectedOffers, 2)
  assert.equal(stats.selectedStudents, 1)
  assert.equal(stats.placementPercentage, 100)
  assert.equal(stats.averagePackageLpa, 8)
  assert.equal(stats.applicationStatusCounts.under_review, 1)

  const departmentStats = getDepartmentWiseStatsFromStore(data)
  assert.deepEqual(departmentStats, [{
    department: 'Computer Science',
    code: 'CSE',
    registeredStudents: 1,
    totalApplications: 3,
    placedStudents: 1,
    placementRate: 100
  }])
})

test('monthly placement trends count only applications from the requested year', () => {
  const trends = getMonthlyPlacementTrendsFromStore([
    { status: 'selected', appliedAt: '2024-03-12T12:00:00.000Z' },
    { status: 'under_review', appliedAt: '2024-03-20T12:00:00.000Z' },
    { status: 'selected', appliedAt: '2023-03-20T12:00:00.000Z' }
  ], 2024)

  assert.equal(trends.length, 12)
  assert.deepEqual(trends[2], { month: 'Mar', totalApplications: 2, selected: 1 })
  assert.deepEqual(trends[1], { month: 'Feb', totalApplications: 0, selected: 0 })
})
