import React, { lazy, Suspense, useEffect, useState, useCallback, useMemo } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import Toast from './components/Toast.jsx'
import NotificationDrawer from './components/NotificationDrawer.jsx'
import EligibilityModal from './components/EligibilityModal.jsx'
import AuthScreen from './components/auth/AuthScreen.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { RouteStatusPage } from './components/RouteStatusPages.jsx'

// Student Views
const StudentOverview = lazy(() => import('./components/student/StudentOverview.jsx'))
const OpportunitiesView = lazy(() => import('./components/student/OpportunitiesView.jsx'))
const ApplicationsView = lazy(() => import('./components/student/ApplicationsView.jsx'))
const ReadinessView = lazy(() => import('./components/student/ReadinessView.jsx'))
const ProfileView = lazy(() => import('./components/student/ProfileView.jsx'))
const InternshipsView = lazy(() => import('./components/student/InternshipsView.jsx'))
const CertificatesView = lazy(() => import('./components/student/CertificatesView.jsx'))
const AttendanceView = lazy(() => import('./components/student/AttendanceView.jsx'))
const MockInterviewsView = lazy(() => import('./components/student/MockInterviewsView.jsx'))
const SettingsView = lazy(() => import('./components/student/SettingsView.jsx'))

// Officer Views
const OfficerOverview = lazy(() => import('./components/officer/OfficerOverview.jsx'))
const DrivesManagement = lazy(() => import('./components/officer/DrivesManagement.jsx'))
const ApplicantsManagement = lazy(() => import('./components/officer/ApplicantsManagement.jsx'))
const CompaniesManagement = lazy(() => import('./components/officer/CompaniesManagement.jsx'))
const RoundsManagement = lazy(() => import('./components/officer/RoundsManagement.jsx'))
const AttendanceSessionsView = lazy(() => import('./components/officer/AttendanceSessionsView.jsx'))
const MockInterviewManagement = lazy(() => import('./components/officer/MockInterviewManagement.jsx'))

// Admin Views
const UserManagement = lazy(() => import('./components/admin/UserManagement.jsx'))
const DepartmentsManagement = lazy(() => import('./components/admin/DepartmentsManagement.jsx'))
const AuditLogsView = lazy(() => import('./components/admin/AuditLogsView.jsx'))

import { api } from './lib/api.js'
import { connectRealtime } from './lib/realtime.js'
import { useAuthStore } from './store/authStore.js'

const roleViews = {
  student: [
    ['Overview', 'dashboard'],
    ['My Profile', 'profile'],
    ['Internships', 'internships'],
    ['Certificates', 'certificates'],
    ['Attendance', 'attendance'],
    ['Opportunities', 'opportunities'],
    ['Applications', 'applications'],
    ['Mock Interviews', 'mock-interviews'],
    ['Readiness & Prep', 'readiness'],
    ['Settings', 'settings']
  ],
  placement_officer: [
    ['Overview', 'dashboard'],
    ['Placement Drives', 'drives'],
    ['Applicants', 'applicants'],
    ['Interview Rounds', 'interview-rounds'],
    ['Attendance Sessions', 'attendance-sessions'],
    ['Mock Interview Management', 'mock-interviews'],
    ['Companies', 'companies'],
    ['Analytics', 'analytics']
  ],
  recruiter: [
    ['Overview', 'dashboard'],
    ['Placement Drives', 'drives'],
    ['Applicants', 'applicants'],
    ['Interview Rounds', 'interview-rounds']
  ],
  faculty_mentor: [
    ['Overview', 'dashboard'],
    ['Mentees', 'mentees'],
    ['Mock Interviews', 'mock-interviews'],
    ['Analytics', 'analytics']
  ],
  admin: [
    ['Overview', 'dashboard'],
    ['User Accounts', 'users'],
    ['Departments', 'departments'],
    ['Audit Logs', 'audit-logs'],
    ['Placement Drives', 'drives'],
    ['Attendance Sessions', 'attendance-sessions'],
    ['Mock Interview Management', 'mock-interviews'],
    ['Analytics', 'analytics']
  ]
}

const routeDefinitions = Object.entries(roleViews).flatMap(([role, views]) => {
  const prefix = role === 'placement_officer' ? 'officer' : role === 'faculty_mentor' ? 'mentor' : role
  return views.map(([view, slug]) => ({
    role,
    view,
    path: `/${prefix}/${slug}`
  }))
})

const homePathForRole = (role) => routeDefinitions.find((route) => route.role === role)?.path || '/403'
const pathForView = (role, view) => routeDefinitions.find((route) => route.role === role && route.view === view)?.path

export default function App() {
  const { user, profile, loading, setSession, setProfile, setLoading, clearSession } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const currentRoute = routeDefinitions.find((route) => route.path === location.pathname)
  const currentView = currentRoute?.view || (location.pathname === '/403' ? 'Access Denied' : location.pathname === '/500' ? 'Server Error' : 'Not Found')
  const [toast, setToast] = useState(null)
  const [authError, setAuthError] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState([])
  const [selectedDriveForEligibility, setSelectedDriveForEligibility] = useState(null)

  // Domain Data States
  const [drives, setDrives] = useState([])
  const [applications, setApplications] = useState([])
  const [companies, setCompanies] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [departmentStats, setDepartmentStats] = useState([])
  const [usersList, setUsersList] = useState([])
  const [departments, setDepartments] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const sidebarCounts = useMemo(() => ({
    drives: drives.length,
    applications: applications.length,
    users: usersList.length
  }), [drives.length, applications.length, usersList.length])

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }, [])
  const openNotifications = useCallback(() => setShowNotifications(true), [])
  const closeNotifications = useCallback(() => setShowNotifications(false), [])
  const closeToast = useCallback(() => setToast(null), [])
  const handleMarkAllNotificationsRead = useCallback(async () => {
    try {
      await api.markAllNotificationsRead()
      setUnreadNotifications([])
      notify('All notifications marked as read', 'info')
    } catch (error) {
      notify(error.message || 'Could not mark notifications as read.', 'error')
    }
  }, [notify])
  const handleMarkNotificationRead = useCallback(async (id) => {
    try {
      await api.markNotificationRead(id)
      setUnreadNotifications((previous) => previous.filter((notification) => (notification._id || notification.id) !== id))
    } catch (error) {
      notify(error.message || 'Could not mark this notification as read.', 'error')
    }
  }, [notify])

  // Restore session on load
  useEffect(() => {
    const token = localStorage.getItem('campusconnect_token')
    if (!token) {
      setLoading(false)
      return
    }
    api.me()
      .then((res) => {
        const u = res.data?.user || res.user
        const p = res.data?.profile || res.profile
        setSession(u, token, p)
      })
      .catch((error) => {
        clearSession()
        if (error.status !== 401) {
          setAuthError(error.message || 'Could not verify your session. Please sign in again.')
        }
      })
  }, [clearSession, setAuthError, setLoading, setSession])

  useEffect(() => {
    const handleServerError = () => navigate('/500')
    window.addEventListener('campusconnect:server-error', handleServerError)
    return () => window.removeEventListener('campusconnect:server-error', handleServerError)
  }, [navigate])

  // Fetch live domain data based on role
  const refreshData = useCallback(() => {
    if (!user) return

    if (user.role === 'student') {
      api.getOpportunities()
        .then((res) => setDrives(res.data || res.drives || []))
        .catch((error) => notify(error.message || 'Could not load opportunities.', 'error'))

      api.getStudentApplications()
        .then((res) => setApplications(res.data || res.applications || []))
        .catch((error) => notify(error.message || 'Could not load your applications.', 'error'))

      api.getStudentProfile()
        .then((res) => setProfile(res.data?.profile || res.profile))
        .catch((error) => notify(error.message || 'Could not load your profile.', 'error'))
    } else {
      api.drives()
        .then((res) => setDrives(res.data || res.drives || []))
        .catch((error) => notify(error.message || 'Could not load placement drives.', 'error'))

      api.applications()
        .then((res) => setApplications(res.data || res.applications || []))
        .catch((error) => notify(error.message || 'Could not load applications.', 'error'))

      api.getCompanies()
        .then((res) => setCompanies(res.data?.companies || res.data || []))
        .catch((error) => notify(error.message || 'Could not load companies.', 'error'))
    }

    if (['placement_officer', 'admin'].includes(user.role)) {
      Promise.all([api.getOfficerAnalytics(), api.getDepartmentStats()])
        .then(([statsResponse, departmentsResponse]) => {
          setAnalytics(statsResponse.data?.stats || statsResponse.data || null)
          setDepartmentStats(departmentsResponse.data?.departmentStats || [])
        })
        .catch((error) => notify(error.message || 'Failed to load placement analytics', 'error'))
    }

    if (user.role === 'admin') {
      api.getUsers()
        .then((res) => setUsersList(res.data || []))
        .catch((error) => notify(error.message || 'Could not load users.', 'error'))

      api.getDepartments()
        .then((res) => setDepartments(res.data?.departments || res.data || []))
        .catch((error) => notify(error.message || 'Could not load departments.', 'error'))

      api.getAuditLogs({ limit: 20 })
        .then((res) => setAuditLogs(res.data || []))
        .catch((error) => notify(error.message || 'Could not load audit logs.', 'error'))
    }

    api.getNotifications({ limit: 10, unreadOnly: 'true' })
      .then((res) => setUnreadNotifications(res.data?.notifications || []))
      .catch((error) => notify(error.message || 'Could not load notifications.', 'error'))
  }, [notify, user, setProfile])

  useEffect(() => {
    refreshData()
  }, [user?.role, refreshData])

  // Socket.IO live events
  useEffect(() => {
    if (!user) return undefined
    return connectRealtime(user._id || user.id, user.role, {
      onNotification: (notif) => {
        setUnreadNotifications((prev) => [notif, ...prev])
        notify(`🔔 ${notif.title}: ${notif.message}`, 'info')
      },
      onDrivePublished: (drive) => {
        setDrives((prev) => [drive, ...prev])
        refreshData()
        notify(`📢 New Drive: ${drive.title} published!`, 'success')
      },
      onApplicationUpdated: (app) => {
        setApplications((prev) =>
          prev.map((item) =>
            (item._id || item.id) === (app._id || app.id) ? { ...item, status: app.status } : item
          )
        )
        refreshData()
        notify(`Application status updated to ${app.status.replace('_', ' ').toUpperCase()}`, 'info')
      }
    })
  }, [user, notify, refreshData])

  // Auth Handlers
  const handleLogin = async (email, password) => {
    setAuthError('')
    try {
      const res = await api.login(email, password)
      if (res.data?.requiresMfa || res.requiresMfa) {
        return {
          requiresMfa: true,
          challengeToken: res.data?.challengeToken || res.challengeToken
        }
      }
      const u = res.data?.user || res.user
      const t = res.data?.token || res.token
      const p = res.data?.profile || res.profile
      setSession(u, t, p)
      navigate(homePathForRole(u.role), { replace: true })
      notify(`Welcome back, ${u.name}!`, 'success')
      return { authenticated: true }
    } catch (err) {
      setAuthError(err.message || 'Login failed')
      return { authenticated: false }
    }
  }

  const handleVerifyMfaLogin = async (challengeToken, code) => {
    setAuthError('')
    try {
      const res = await api.verifyMfaLogin(challengeToken, code)
      const u = res.data?.user || res.user
      const token = res.data?.token || res.token
      const p = res.data?.profile || res.profile
      setSession(u, token, p)
      navigate(homePathForRole(u.role), { replace: true })
      notify(`Welcome back, ${u.name}!`, 'success')
      return { authenticated: true }
    } catch (err) {
      setAuthError(err.message || 'Verification failed')
      return { authenticated: false }
    }
  }

  const handleRegister = async (payload) => {
    setAuthError('')
    try {
      const res = await api.register(payload)
      const u = res.data?.user || res.user
      const t = res.data?.token || res.token
      setSession(u, t)
      navigate(homePathForRole(u.role), { replace: true })
      notify('Registration successful! Complete your profile to apply.', 'success')
    } catch (err) {
      setAuthError(err.message || 'Registration failed')
    }
  }

  const handleLogout = useCallback(async () => {
    let logoutError
    try {
      await api.logout()
    } catch (error) {
      logoutError = error
    }
    clearSession()
    setAuthError(logoutError
      ? `Signed out on this device, but server logout failed: ${logoutError.message || 'Please try again.'}`
      : '')
  }, [clearSession, setAuthError])

  // Domain Actions
  const handleApplyDrive = async (driveId, coverNote) => {
    try {
      const res = await api.applyDrive(driveId, coverNote)
      const newApp = res.data?.application || res.application
      if (!newApp) throw new Error('The server did not return the submitted application.')
      setApplications((prev) => [newApp, ...prev])
      notify('Application submitted successfully!', 'success')
      refreshData()
    } catch (err) {
      notify(err.message || 'Application failed', 'error')
    }
  }

  const handleWithdrawApplication = async (appId) => {
    try {
      await api.withdrawApplication(appId, 'Student voluntary withdrawal')
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status: 'withdrawn' } : a))
      )
      notify('Application withdrawn', 'info')
    } catch (err) {
      notify(err.message || 'Failed to withdraw', 'error')
    }
  }

  const handleSaveProfile = async (profileData) => {
    try {
      const res = await api.updateStudentProfile(profileData)
      const updatedProfile = res.data?.profile || res.profile || profileData
      const updatedUser = res.data?.user || res.user || (user ? { ...user, name: profileData.name || user.name } : null)
      setProfile(updatedProfile)
      if (updatedUser) {
        useAuthStore.setState({ user: updatedUser })
      }
      notify('Profile updated successfully!', 'success')
      refreshData()
    } catch (err) {
      notify(err.message || 'Failed to update profile', 'error')
    }
  }

  const handleUploadResume = async (formData) => {
    try {
      const res = await api.uploadResume(formData)
      const resume = res.data?.resume || res.resume
      if (resume) {
        setProfile({ ...(profile || {}), resume })
      }
      notify('Resume uploaded successfully!', 'success')
      refreshData()
    } catch (err) {
      notify(err.message || 'Failed to upload resume', 'error')
    }
  }

  const handleUploadCoverLetter = async (formData) => {
    try {
      const res = await api.uploadCoverLetter(formData)
      const coverLetter = res.data?.coverLetter || res.coverLetter
      if (coverLetter) setProfile({ ...(profile || {}), coverLetter })
      notify('Cover letter uploaded successfully!', 'success')
      refreshData()
    } catch (err) {
      notify(err.message || 'Failed to upload cover letter', 'error')
    }
  }

  const handleCreateDrive = async (drivePayload) => {
    try {
      const res = await api.createDrive(drivePayload)
      const newDrive = res.data?.drive || res.drive
      if (!newDrive) throw new Error('The server did not return the created placement drive.')
      setDrives((prev) => [newDrive, ...prev])
      refreshData()
      notify('Placement drive created successfully!', 'success')
      return newDrive
    } catch (err) {
      notify(err.message || 'Failed to create drive', 'error')
      throw err
    }
  }

  const handlePublishDrive = async (driveId) => {
    try {
      await api.publishDrive(driveId)
      setDrives((prev) =>
        prev.map((d) => (d._id === driveId ? { ...d, status: 'published' } : d))
      )
      refreshData()
      notify('Drive published to all eligible students!', 'success')
    } catch (err) {
      notify(err.message || 'Failed to publish drive', 'error')
    }
  }

  const handleCloseDrive = async (driveId) => {
    try {
      await api.closeDrive(driveId)
      setDrives((prev) =>
        prev.map((d) => (d._id === driveId ? { ...d, status: 'closed' } : d))
      )
      refreshData()
      notify('Drive closed for applications', 'info')
    } catch (err) {
      notify(err.message || 'Failed to close drive', 'error')
    }
  }

  const handleDeleteDrive = async (driveId) => {
    try {
      await api.deleteDrive(driveId)
      setDrives((prev) => prev.filter((drive) => drive._id !== driveId))
      refreshData()
      notify('Placement drive removed. Existing applications are preserved.', 'success')
      return true
    } catch (err) {
      notify(err.message || 'Failed to remove placement drive', 'error')
      return false
    }
  }

  const handleUpdateApplicationStatus = async (appId, status) => {
    try {
      await api.updateApplicationStatus(appId, status)
      setApplications((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, status } : a))
      )
      refreshData()
      notify(`Application status updated to ${status.toUpperCase()}`, 'success')
    } catch (err) {
      notify(err.message || 'Failed to update status', 'error')
    }
  }

  const handleBulkShortlist = async (appIds, driveId) => {
    try {
      await api.bulkShortlist(appIds, driveId)
      setApplications((prev) =>
        prev.map((a) => (appIds.includes(a._id) ? { ...a, status: 'shortlisted' } : a))
      )
      refreshData()
      notify(`${appIds.length} candidates shortlisted!`, 'success')
    } catch (err) {
      notify(err.message || 'Bulk shortlist failed', 'error')
    }
  }

  const handleExportCSV = () => {
    // Generate real CSV from current applicants
    const headers = ['Applicant Name', 'Email', 'Drive', 'Company', 'CGPA', 'Status', 'Submitted At']
    const rows = applications.map((a) => [
      `"${a.student?.name || 'Arjun Rao'}"`,
      `"${a.student?.email || 'student@campusconnect.edu'}"`,
      `"${a.drive?.title || 'Drive'}"`,
      `"${a.drive?.company?.name || 'Company'}"`,
      `"${a.student?.profile?.cgpa || '7.11'}"`,
      `"${a.status}"`,
      `"${new Date(a.createdAt || Date.now()).toLocaleDateString()}"`
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `CampusConnect_Applicants_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    notify('Applicant data exported to CSV spreadsheet!', 'success')
  }

  const handleCreateCompany = async (companyPayload) => {
    try {
      const res = await api.createCompany(companyPayload)
      const newCompany = res.data?.company || res.company
      if (!newCompany) throw new Error('The server did not return the created company.')
      setCompanies((prev) => [newCompany, ...prev])
      notify('Corporate partner added successfully!', 'success')
      return newCompany
    } catch (err) {
      notify(err.message || 'Failed to add company', 'error')
      throw err
    }
  }

  const handleDeleteCompany = async (companyId) => {
    try {
      await api.deleteCompany(companyId)
      setCompanies((prev) => prev.filter((company) => (company._id || company.id) !== companyId))
      notify('Company removed from active partners. Existing drives are unchanged.', 'success')
      return true
    } catch (err) {
      notify(err.message || 'Failed to remove company', 'error')
      return false
    }
  }

  const handleUpdateUserStatus = async (userId, isActive) => {
    try {
      await api.updateUserStatus(userId, isActive)
      setUsersList((prev) =>
        prev.map((u) => ((u._id || u.id) === userId ? { ...u, isActive } : u))
      )
      notify(`User account ${isActive ? 'activated' : 'disabled'}`, 'info')
    } catch (err) {
      notify(err.message || 'Failed to update user', 'error')
    }
  }

  const handleVerifyStudentAcademic = async (profileId) => {
    try {
      await api.verifyStudentAcademic(profileId, { isVerified: true })
      setUsersList((prev) =>
        prev.map((u) =>
          u.profile?._id === profileId || u._id === profileId
            ? { ...u, profile: { ...u.profile, isAcademicVerified: true } }
            : u
        )
      )
      notify('Student academic records verified! Application permissions enabled.', 'success')
      refreshData()
      return true
    } catch (err) {
      notify(err.message || 'Verification failed', 'error')
      return false
    }
  }

  const handleCreateDepartment = async (deptPayload) => {
    try {
      const res = await api.createDepartment(deptPayload)
      const department = res.data?.department || res.department
      if (!department) throw new Error('The server did not return the created department.')
      setDepartments((prev) => [...prev, department])
      notify('Department created successfully!', 'success')
    } catch (err) {
      notify(err.message || 'Failed to create department', 'error')
    }
  }

  const navigateToView = useCallback((view) => {
    const path = pathForView(user?.role, view)
    if (path) {
      navigate(path)
    } else {
      notify('This page is not available for your account.', 'error')
    }
  }, [navigate, notify, user?.role])

  const homePath = homePathForRole(user?.role)
  const renderView = (view) => {
    const overview = (
      <OfficerOverview
        analytics={analytics}
        departmentStats={departmentStats}
        drives={drives}
        applications={applications}
        onNavigate={navigateToView}
        onExportCSV={handleExportCSV}
      />
    )

    switch (view) {
      case 'Overview':
        return user.role === 'student'
          ? (
            <StudentOverview
              user={user}
              profile={profile}
              drives={drives}
              applications={applications}
              onNavigate={navigateToView}
              onOpenEligibility={setSelectedDriveForEligibility}
            />
          )
          : overview
      case 'My Profile':
        return (
          <ProfileView
            user={user}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onUploadResume={handleUploadResume}
            onUploadCoverLetter={handleUploadCoverLetter}
          />
        )
      case 'Internships':
        return <InternshipsView />
      case 'Certificates':
        return <CertificatesView />
      case 'Attendance':
        return <AttendanceView profile={profile} />
      case 'Opportunities':
        return (
          <OpportunitiesView
            drives={drives}
            profile={profile}
            applications={applications}
            onOpenEligibility={setSelectedDriveForEligibility}
          />
        )
      case 'Applications':
        return <ApplicationsView applications={applications} onWithdraw={handleWithdrawApplication} />
      case 'Readiness & Prep':
        return <ReadinessView onRefresh={refreshData} />
      case 'Settings':
        return <SettingsView user={user} profile={profile} onEditProfile={() => navigateToView('My Profile')} />
      case 'Mock Interviews':
        return user.role === 'student'
          ? <MockInterviewsView onNavigate={navigateToView} />
          : <MockInterviewManagement />
      case 'Placement Drives':
        return (
          <DrivesManagement
            drives={drives}
            companies={user.role === 'recruiter' ? undefined : companies}
            onCreateDrive={handleCreateDrive}
            onCreateCompany={user.role === 'recruiter' ? undefined : handleCreateCompany}
            onPublishDrive={handlePublishDrive}
            onCloseDrive={handleCloseDrive}
            onDeleteDrive={handleDeleteDrive}
            onRefresh={refreshData}
          />
        )
      case 'Applicants':
        return (
          <ApplicantsManagement
            applications={applications}
            drives={drives}
            onUpdateStatus={handleUpdateApplicationStatus}
            onBulkShortlist={handleBulkShortlist}
            onExportCSV={handleExportCSV}
          />
        )
      case 'Interview Rounds':
        return <RoundsManagement drives={drives} />
      case 'Attendance Sessions':
        return <AttendanceSessionsView />
      case 'Mock Interview Management':
        return <MockInterviewManagement />
      case 'Companies':
        return <CompaniesManagement companies={companies} onCreateCompany={handleCreateCompany} onDeleteCompany={handleDeleteCompany} />
      case 'Mentees':
      case 'Analytics':
        return overview
      case 'User Accounts':
        return <UserManagement users={usersList} onUpdateUserStatus={handleUpdateUserStatus} onVerifyStudent={handleVerifyStudentAcademic} onRefresh={refreshData} />
      case 'Departments':
        return <DepartmentsManagement departments={departments} onCreateDepartment={handleCreateDepartment} />
      case 'Audit Logs':
        return <AuditLogsView logs={auditLogs} />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center transition-colors">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Loading CampusConnect...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<AuthScreen onLogin={handleLogin} onVerifyMfa={handleVerifyMfaLogin} onRegister={handleRegister} error={authError} />} />
        <Route path="/student/*" element={<Navigate to="/login" replace />} />
        <Route path="/officer/*" element={<Navigate to="/login" replace />} />
        <Route path="/recruiter/*" element={<Navigate to="/login" replace />} />
        <Route path="/mentor/*" element={<Navigate to="/login" replace />} />
        <Route path="/admin/*" element={<Navigate to="/login" replace />} />
        <Route path="/403" element={<RouteStatusPage code="403" title="Access denied" description="Your account does not have permission to view this page." homePath="/login" />} />
        <Route path="/500" element={<RouteStatusPage code="500" title="Server error" description="The server could not complete your request. Please try again." homePath="/login" retry={() => window.location.reload()} />} />
        <Route path="*" element={<RouteStatusPage code="404" title="Page not found" description="The page you requested does not exist or may have moved." homePath="/login" />} />
      </Routes>
    )
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex text-slate-900 dark:text-slate-100 transition-colors ${user.role === 'student' ? 'portal-shell' : ''}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        user={user}
        currentView={currentView}
        onViewChange={navigateToView}
        onLogout={handleLogout}
        counts={sidebarCounts}
      />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          user={user}
          view={currentView}
          unreadCount={unreadNotifications.length}
          onOpenNotifications={openNotifications}
          onRefresh={refreshData}
          onLogout={handleLogout}
        />

        <main className={`flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto ${user.role === 'student' ? 'portal-main' : ''}`}>
          <Suspense fallback={<div className="portal-empty" role="status">Loading page…</div>}>
            <Routes>
              <Route path="/" element={<Navigate to={homePath} replace />} />
              <Route path="/login" element={<Navigate to={homePath} replace />} />
              {routeDefinitions.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <ProtectedRoute user={user} allowedRoles={[route.role]}>
                      {renderView(route.view)}
                    </ProtectedRoute>
                  }
                />
              ))}
              <Route
                path="/403"
                element={
                  <RouteStatusPage
                    code="403"
                    title="Access denied"
                    description="Your account does not have permission to view this page."
                    homePath={homePath}
                  />
                }
              />
              <Route
                path="/500"
                element={
                  <RouteStatusPage
                    code="500"
                    title="Server error"
                    description="The server could not complete your request. Please try again."
                    homePath={homePath}
                    retry={refreshData}
                  />
                }
              />
              <Route
                path="*"
                element={
                  <RouteStatusPage
                    code="404"
                    title="Page not found"
                    description="The page you requested does not exist or may have moved."
                    homePath={homePath}
                  />
                }
              />
            </Routes>
          </Suspense>
        </main>
      </div>

      {/* Real-time Notifications Slide-Over Drawer */}
      <NotificationDrawer
        isOpen={showNotifications}
        notifications={unreadNotifications}
        onClose={closeNotifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onMarkRead={handleMarkNotificationRead}
      />

      {/* Dynamic Automated Server-Side Eligibility Modal */}
      {selectedDriveForEligibility && (
        <EligibilityModal
          drive={selectedDriveForEligibility}
          profile={profile}
          onApply={handleApplyDrive}
          onClose={() => setSelectedDriveForEligibility(null)}
        />
      )}

      {/* Animated SaaS Toast Alert */}
      <Toast toast={toast} onClose={closeToast} />
    </div>
  )
}
