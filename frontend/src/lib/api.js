import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('campusconnect_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => {
    // If backend uses standard envelope { success: true, data: ..., message: ... }
    if (response.data && response.data.success !== undefined) {
      return response.data
    }
    return response.data
  },
  (error) => {
    const data = error.response?.data
    const message = data?.message || data?.error || (
      error.code === 'ERR_NETWORK'
        ? 'Unable to reach the server. Check your connection and try again.'
        : 'Request failed'
    )
    const apiError = new Error(message)
    apiError.status = error.response?.status
    apiError.reasons = data?.reasons || []
    apiError.errors = data?.errors || []
    if (apiError.status >= 500 && apiError.status !== 503 && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('campusconnect:server-error'))
    }
    throw apiError
  }
)

export const api = {
  // Auth
  login: (email, password) => client.post('/auth/login', { email, password }),
  verifyMfaLogin: (challengeToken, code) => client.post('/auth/mfa/verify', { challengeToken, code }),
  register: (payload) => client.post('/auth/register', payload),
  me: () => client.get('/auth/me'),
  logout: () => client.post('/auth/logout'),

  // Student specific
  getStudentProfile: () => client.get('/students/profile'),
  updateStudentProfile: (payload) => client.put('/students/profile', payload),
  uploadResume: (formData) => client.post('/students/profile/resume', formData),
  uploadCoverLetter: (formData) => client.post('/students/profile/cover-letter', formData),
  getStudentDashboard: () => client.get('/students/dashboard'),
  getOpportunities: (params = {}) => client.get('/students/opportunities', { params }),
  checkEligibility: (driveId) => client.get(`/students/opportunities/${driveId}/eligibility`),
  getStudentApplications: (params = {}) => client.get('/students/applications', { params }),
  applyDrive: (driveId, coverNote = '') => client.post('/students/applications', { driveId, coverNote }),
  withdrawApplication: (applicationId, reason = '') => client.patch(`/students/applications/${applicationId}/withdraw`, { reason }),
  getInternships: () => client.get('/students/internships'),
  createInternship: (payload) => client.post('/students/internships', payload),
  updateInternship: (id, payload) => client.put(`/students/internships/${id}`, payload),
  deleteInternship: (id) => client.delete(`/students/internships/${id}`),
  getCertificates: () => client.get('/students/certificates'),
  createCertificate: (payload) => client.post('/students/certificates', payload),
  updateCertificate: (id, payload) => client.put(`/students/certificates/${id}`, payload),
  deleteCertificate: (id) => client.delete(`/students/certificates/${id}`),
  getMockInterviews: (params = {}) => client.get('/students/mock-interviews', { params }),
  getAttendanceSessions: (params = {}) => client.get('/attendance/sessions', { params }),
  createAttendanceSession: (payload) => client.post('/attendance/sessions', payload),
  getAttendanceHistory: (params = {}) => client.get('/attendance/history', { params }),
  checkInAttendance: (payload) => client.post('/attendance/check-in', payload),

  // Companies
  getCompanies: (params = {}) => client.get('/companies', { params }),
  getCompanyById: (id) => client.get(`/companies/${id}`),
  createCompany: (payload) => client.post('/companies', payload),
  updateCompany: (id, payload) => client.put(`/companies/${id}`, payload),
  deleteCompany: (id) => client.delete(`/companies/${id}`),

  // Placement Drives
  drives: (search = '', params = {}) => client.get('/drives', { params: { search, ...params } }),
  getDriveById: (id) => client.get(`/drives/${id}`),
  createDrive: (payload) => client.post('/drives', payload),
  updateDrive: (id, payload) => client.put(`/drives/${id}`, payload),
  publishDrive: (id) => client.patch(`/drives/${id}/publish`),
  closeDrive: (id) => client.patch(`/drives/${id}/close`),
  deleteDrive: (id) => client.delete(`/drives/${id}`),
  cancelDrive: (id) => client.patch(`/drives/${id}/cancel`),
  getEligibleStudents: (id) => client.get(`/drives/${id}/eligible-students`),

  // Candidate Applications (Officer/Admin)
  applications: (params = {}) => client.get('/applications', { params }),
  getApplicationById: (id) => client.get(`/applications/${id}`),
  updateApplicationStatus: (id, status, remarks = '') => client.patch(`/applications/${id}/status`, { status, remarks }),
  bulkShortlist: (applicationIds, driveId, remarks = '') => client.post('/applications/bulk-shortlist', { applicationIds, driveId, remarks }),
  exportApplicationsCSV: (params = {}) => client.get('/applications/export', { params, responseType: 'blob' }),

  // Interview Rounds
  getRounds: (driveId) => client.get(`/rounds/drive/${driveId}`),
  createRound: (payload) => client.post('/rounds', payload),
  updateRound: (id, payload) => client.put(`/rounds/${id}`, payload),
  addCandidatesToRound: (roundId, applicationIds) => client.post(`/rounds/${roundId}/candidates`, { applicationIds }),
  updateCandidateResult: (roundId, candidateId, payload) => client.patch(`/rounds/${roundId}/candidates/${candidateId}/result`, payload),
  completeRound: (roundId) => client.patch(`/rounds/${roundId}/complete`),

  // Admin & Analytics
  getAdminDashboard: () => client.get('/admin/dashboard'),
  getUsers: (params = {}) => client.get('/admin/users', { params }),
  updateUserStatus: (id, isActive) => client.patch(`/admin/users/${id}/status`, { isActive }),
  createOfficer: (payload) => client.post('/admin/users/officers', payload),
  createStaff: (payload) => client.post('/admin/users/staff', payload),
  assignMentor: (payload) => client.patch('/admin/mentors/assign', payload),
  updateUserRole: (id, role) => client.patch(`/admin/users/${id}/role`, { role }),
  verifyStudentAcademic: (studentId, payload) => client.patch(`/admin/students/${studentId}/verify`, payload),
  getDepartments: () => client.get('/admin/departments'),
  createDepartment: (payload) => client.post('/admin/departments', payload),
  updateDepartment: (id, payload) => client.put(`/admin/departments/${id}`, payload),
  getAuditLogs: (params = {}) => client.get('/admin/audit-logs', { params }),

  getOfficerAnalytics: () => client.get('/admin/analytics/officer-stats'),
  getDepartmentStats: () => client.get('/admin/analytics/department-stats'),
  getMonthlyTrends: (year) => client.get('/admin/analytics/monthly-trends', { params: { year } }),

  // In-app Notifications
  getNotifications: (params = {}) => client.get('/notifications', { params }),
  markNotificationRead: (id) => client.patch(`/notifications/${id}/read`),
  markAllNotificationsRead: () => client.patch('/notifications/read-all'),

  // Interview Preparation
  getPrepResources: (params = {}) => client.get('/preparation/resources', { params }),
  createPrepResource: (payload) => client.post('/preparation/resources', payload),
  getPrepProgress: () => client.get('/preparation/progress'),
  updatePrepProgress: (payload) => client.put('/preparation/progress', payload),
  getSecuritySettings: () => client.get('/account/security'),
  changePassword: (payload) => client.post('/account/password', payload),
  beginMfaSetup: (method = 'authenticator') => client.post('/account/mfa/setup', { method }),
  enableMfa: (code) => client.post('/account/mfa/enable', { code }),
  sendMfaDisableCode: () => client.post('/account/mfa/email-code'),
  disableMfa: (payload) => client.post('/account/mfa/disable', payload),
  createMockInterview: (payload) => client.post('/mock-interviews', payload),
  getManagedMockInterviews: (params = {}) => client.get('/mock-interviews', { params }),
  getMockInterviewStudents: (params = {}) => client.get('/mock-interviews/students', { params }),
  updateMockInterview: (id, payload) => client.patch(`/mock-interviews/${id}`, payload),

  // Compatibility aliases
  analytics: () => client.get('/admin/analytics/officer-stats').then(res => ({ analytics: res.data?.stats || res.data }))
}

export default api
