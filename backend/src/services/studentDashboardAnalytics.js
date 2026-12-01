const PUBLISHED_DRIVE_STATUSES = new Set(['published', 'open', 'closed'])
const MONTHS_TO_SHOW = 6

function parseDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function getStudentActivityDateRange(now = new Date()) {
  return {
    start: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - MONTHS_TO_SHOW + 1, 1)),
    end: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))
  }
}

export function createStudentMonthlyActivity(drives = [], applications = [], now = new Date()) {
  const { start, end } = getStudentActivityDateRange(now)
  const months = Array.from({ length: MONTHS_TO_SHOW }, (_, index) => {
    const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1))
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`
    return {
      key,
      month: new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(date),
      period: new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date),
      drives: 0,
      applications: 0
    }
  })
  const monthByKey = new Map(months.map((month) => [month.key, month]))

  drives.forEach((drive) => {
    if (!PUBLISHED_DRIVE_STATUSES.has(drive.status) || drive.archivedAt) return
    const publishedAt = parseDate(drive.publishedAt || drive.createdAt)
    if (!publishedAt || publishedAt < start || publishedAt >= end) return

    const month = monthByKey.get(`${publishedAt.getUTCFullYear()}-${publishedAt.getUTCMonth()}`)
    if (month) month.drives += 1
  })

  applications.forEach((application) => {
    const appliedAt = parseDate(application.appliedAt || application.createdAt)
    if (!appliedAt || appliedAt < start || appliedAt >= end) return

    const month = monthByKey.get(`${appliedAt.getUTCFullYear()}-${appliedAt.getUTCMonth()}`)
    if (month) month.applications += 1
  })

  return months.map(({ key, ...month }) => month)
}
