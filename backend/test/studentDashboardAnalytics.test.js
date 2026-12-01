import test from 'node:test'
import assert from 'node:assert/strict'
import { createStudentMonthlyActivity } from '../src/services/studentDashboardAnalytics.js'

test('student activity summarizes published drives and applications over the last six months', () => {
  const activity = createStudentMonthlyActivity(
    [
      { status: 'published', publishedAt: '2026-07-14T12:00:00.000Z' },
      { status: 'closed', publishedAt: '2026-09-02T12:00:00.000Z' },
      { status: 'open', createdAt: '2026-11-05T12:00:00.000Z' },
      { status: 'draft', createdAt: '2026-10-05T12:00:00.000Z' },
      { status: 'published', publishedAt: '2026-08-05T12:00:00.000Z', archivedAt: '2026-08-06T12:00:00.000Z' },
      { status: 'published', publishedAt: '2026-06-30T12:00:00.000Z' }
    ],
    [
      { appliedAt: '2026-07-20T12:00:00.000Z' },
      { appliedAt: '2026-09-18T12:00:00.000Z' },
      { createdAt: '2026-12-01T09:00:00.000Z' },
      { appliedAt: 'invalid-date' }
    ],
    new Date('2026-12-01T12:00:00.000Z')
  )

  assert.deepEqual(activity, [
    { month: 'Jul', period: 'Jul 2026', drives: 1, applications: 1 },
    { month: 'Aug', period: 'Aug 2026', drives: 0, applications: 0 },
    { month: 'Sep', period: 'Sep 2026', drives: 1, applications: 1 },
    { month: 'Oct', period: 'Oct 2026', drives: 0, applications: 0 },
    { month: 'Nov', period: 'Nov 2026', drives: 1, applications: 0 },
    { month: 'Dec', period: 'Dec 2026', drives: 0, applications: 1 }
  ])
})

test('student activity returns real zero counts when no dated records exist', () => {
  const activity = createStudentMonthlyActivity(
    [{ status: 'published' }],
    [{ status: 'applied' }],
    new Date('2026-12-01T12:00:00.000Z')
  )

  assert.equal(activity.length, 6)
  assert.equal(activity.reduce((total, month) => total + month.drives + month.applications, 0), 0)
})
