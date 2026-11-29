import React, { useEffect, useState, useCallback } from 'react'
import Navbar from './components/Navbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import Toast from './components/Toast.jsx'
import NotificationDrawer from './components/NotificationDrawer.jsx'
import EligibilityModal from './components/EligibilityModal.jsx'
import AuthScreen from './components/auth/AuthScreen.jsx'

// Student Views
import StudentDashboard from './components/student/StudentDashboard.jsx'
import OpportunitiesView from './components/student/OpportunitiesView.jsx'
import ApplicationsView from './components/student/ApplicationsView.jsx'
import ReadinessView from './components/student/ReadinessView.jsx'
import ProfileView from './components/student/ProfileView.jsx'
import InternshipsView from './components/student/InternshipsView.jsx'
import CertificatesView from './components/student/CertificatesView.jsx'
import AttendanceView from './components/student/AttendanceView.jsx'
import MockInterviewsView from './components/student/MockInterviewsView.jsx'
import SettingsView from './components/student/SettingsView.jsx'

// Officer Views
import OfficerOverview from './components/officer/OfficerOverview.jsx'
import DrivesManagement from './components/officer/DrivesManagement.jsx'
import ApplicantsManagement from './components/officer/ApplicantsManagement.jsx'
import CompaniesManagement from './components/officer/CompaniesManagement.jsx'
import RoundsManagement from './components/officer/RoundsManagement.jsx'
import AttendanceSessionsView from './components/officer/AttendanceSessionsView.jsx'
import MockInterviewManagement from './components/officer/MockInterviewManagement.jsx'

// Admin Views
import UserManagement from './components/admin/UserManagement.jsx'
import DepartmentsManagement from './components/admin/DepartmentsManagement.jsx'
import AuditLogsView from './components/admin/AuditLogsView.jsx'

import { api } from './lib/api.js'
import { connectRealtime } from './lib/realtime.js'
import { useAuthStore } from './store/authStore.js'

export default function App() {
  const { user, profile, loading, setSession, setProfile, setLoading, clearSession } = useAuthStore()
  const [currentView, setCurrentView] = useState('Overview')
  const [toast, setToast] = useState(null)
  const [authError, setAuthError] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState([])
  const [selectedDriveForEligibility, setSelectedDriveForEligibility] = useState(null)

  // Domain Data States
  const [drives, setDrives] = useState([])
  const [applications, setApplications] = useState([])
  const [companies, setCompanies] = useState([])
  const [readiness, setReadiness] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [departmentStats, setDepartmentStats] = useState([])
  const [usersList, setUsersList] = useState([])
  const [departments, setDepartments] = useState([])
  const [auditLogs, setAuditLogs] = useState([])

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }, [])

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
      .catch(() => {
        clearSession()
      })
  }, [clearSession, setLoading, setSession])

  // Fetch live domain data based on role
  const refreshData = useCallback(() => {
    if (!user) return

    if (user.role === 'student') {
      api.getOpportunities()
        .then((res) => setDrives(res.data || res.drives || []))
        .catch(() => {})

      api.getStudentApplications()
        .then((res) => setApplications(res.data || res.applications || []))
        .catch(() => {})

      api.getPrepProgress()
        .then((res) => setReadiness(res.data || res.readiness || null))
        .catch(() => {})

      api.getStudentProfile()
        .then((res) => setProfile(res.data?.profile || res.profile))
        .catch(() => {})
    } else {
      api.drives()
        .then((res) => setDrives(res.data || res.drives || []))
        .catch(() => {})

      api.applications()
        .then((res) => setApplications(res.data || res.applications || []))
        .catch(() => {})

      api.getCompanies()
        .then((res) => setCompanies(res.data?.companies || res.data || []))
        .catch(() => {})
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
        .catch(() => {})

      api.getDepartments()
        .then((res) => setDepartments(res.data?.departments || res.data || []))
        .catch(() => {})

      api.getAuditLogs({ limit: 20 })
        .then((res) => setAuditLogs(res.data || []))
        .catch(() => {})
    }

    api.getNotifications({ limit: 10, unreadOnly: 'true' })
      .then((res) => setUnreadNotifications(res.data?.notifications || []))
      .catch(() => {})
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
      setCurrentView('Overview')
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
      setCurrentView('Overview')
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
      setCurrentView('Overview')
      notify('Registration successful! Complete your profile to apply.', 'success')
    } catch (err) {
      setAuthError(err.message || 'Registration failed')
    }
  }

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (_) {}
    clearSession()
    notify('Logged out successfully', 'info')
  }

  // Domain Actions
  const handleApplyDrive = async (driveId, coverNote) => {
    try {
      const res = await api.applyDrive(driveId, coverNote)
      const newApp = res.data?.application || res.application || {
        _id: 'app_' + Date.now(),
        drive: drives.find((d) => d._id === driveId),
        status: 'applied',
        createdAt: new Date().toISOString()
      }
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
      const newDrive = res.data?.drive || res.drive || { ...drivePayload, _id: 'd_' + Date.now() }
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
      const newCompany = res.data?.company || res.company || { ...companyPayload, _id: 'comp_' + Date.now() }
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
    } catch (err) {
      notify(err.message || 'Verification failed', 'error')
    }
  }

  const handleCreateDepartment = async (deptPayload) => {
    try {
      await api.createDepartment(deptPayload)
      setDepartments((prev) => [...prev, deptPayload])
      notify('Department created successfully!', 'success')
    } catch (err) {
      notify(err.message || 'Failed to create department', 'error')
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
    return <AuthScreen onLogin={handleLogin} onVerifyMfa={handleVerifyMfaLogin} onRegister={handleRegister} error={authError} />
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex text-slate-900 dark:text-slate-100 transition-colors ${user.role === 'student' ? 'portal-shell' : ''}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        user={user}
        currentView={currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
        counts={{
          drives: drives.length,
          applications: applications.length,
          users: usersList.length
        }}
      />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          user={user}
          view={currentView}
          unreadCount={unreadNotifications.length}
          onOpenNotifications={() => setShowNotifications(true)}
          onRefresh={refreshData}
          onLogout={handleLogout}
        />

        <main className={`flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto ${user.role === 'student' ? 'portal-main' : ''}`}>
          {/* Student Role Views */}
          {user.role === 'student' && (
            <>
              {currentView === 'Overview' && (
                <StudentDashboard user={user} profile={profile} onNavigate={setCurrentView} />
              )}
              {currentView === 'Internships' && <InternshipsView />}
              {currentView === 'Certificates' && <CertificatesView />}
              {currentView === 'Attendance' && <AttendanceView profile={profile} />}
              {currentView === 'Mock Interviews' && <MockInterviewsView onNavigate={setCurrentView} />}
              {currentView === 'Settings' && (
                <SettingsView user={user} profile={profile} onEditProfile={() => setCurrentView('My Profile')} />
              )}
              {currentView === 'Opportunities' && (
                <OpportunitiesView
                  drives={drives}
                  profile={profile}
                  applications={applications}
                  onOpenEligibility={(drive) => setSelectedDriveForEligibility(drive)}
                />
              )}
              {currentView === 'Applications' && (
                <ApplicationsView
                  applications={applications}
                  onWithdraw={handleWithdrawApplication}
                  onRefresh={refreshData}
                />
              )}
              {currentView === 'Readiness & Prep' && (
                <ReadinessView readiness={readiness} onRefresh={refreshData} />
              )}
              {currentView === 'My Profile' && (
                <ProfileView
                  user={user}
                  profile={profile}
                  onSaveProfile={handleSaveProfile}
                  onUploadResume={handleUploadResume}
                  onUploadCoverLetter={handleUploadCoverLetter}
                />
              )}
            </>
          )}

          {/* Placement Officer Role Views */}
          {user.role === 'placement_officer' && (
            <>
              {currentView === 'Overview' && (
                <OfficerOverview
                  analytics={analytics}
                  departmentStats={departmentStats}
                  drives={drives}
                  applications={applications}
                  onNavigate={setCurrentView}
                  onExportCSV={handleExportCSV}
                />
              )}
              {currentView === 'Placement Drives' && (
                <DrivesManagement
                  drives={drives}
                  companies={companies}
                  onCreateDrive={handleCreateDrive}
                  onCreateCompany={handleCreateCompany}
                  onPublishDrive={handlePublishDrive}
                  onCloseDrive={handleCloseDrive}
                  onDeleteDrive={handleDeleteDrive}
                  onRefresh={refreshData}
                />
              )}
              {currentView === 'Applicants' && (
                <ApplicantsManagement
                  applications={applications}
                  drives={drives}
                  onUpdateStatus={handleUpdateApplicationStatus}
                  onBulkShortlist={handleBulkShortlist}
                  onExportCSV={handleExportCSV}
                />
              )}
              {currentView === 'Interview Rounds' && (
                <RoundsManagement drives={drives} />
              )}
              {currentView === 'Attendance Sessions' && <AttendanceSessionsView />}
              {currentView === 'Mock Interview Management' && <MockInterviewManagement />}
              {currentView === 'Companies' && (
                <CompaniesManagement
                  companies={companies}
                  onCreateCompany={handleCreateCompany}
                  onDeleteCompany={handleDeleteCompany}
                  onRefresh={refreshData}
                />
              )}
              {currentView === 'Analytics' && (
                <OfficerOverview
                  analytics={analytics}
                  departmentStats={departmentStats}
                  drives={drives}
                  applications={applications}
                  onNavigate={setCurrentView}
                  onExportCSV={handleExportCSV}
                />
              )}
            </>
          )}

          {/* Recruiter Role Views */}
          {user.role === 'recruiter' && (
            <>
              {currentView === 'Overview' && <OfficerOverview analytics={analytics} departmentStats={departmentStats} drives={drives} applications={applications} onNavigate={setCurrentView} onExportCSV={handleExportCSV} />}
              {currentView === 'Placement Drives' && <DrivesManagement drives={drives} companies={companies} onCreateDrive={handleCreateDrive} onPublishDrive={handlePublishDrive} onCloseDrive={handleCloseDrive} onDeleteDrive={handleDeleteDrive} onRefresh={refreshData} />}
              {currentView === 'Applicants' && <ApplicantsManagement applications={applications} drives={drives} onUpdateStatus={handleUpdateApplicationStatus} onBulkShortlist={handleBulkShortlist} onExportCSV={handleExportCSV} />}
              {currentView === 'Interview Rounds' && <RoundsManagement drives={drives} />}
            </>
          )}

          {/* Faculty Mentor Role Views */}
          {user.role === 'faculty_mentor' && (
            <>
              {currentView === 'Overview' && <OfficerOverview analytics={analytics} departmentStats={departmentStats} drives={drives} applications={applications} onNavigate={setCurrentView} onExportCSV={handleExportCSV} />}
              {currentView === 'Mock Interviews' && <MockInterviewManagement />}
              {currentView === 'Mentees' && <OfficerOverview analytics={analytics} departmentStats={departmentStats} drives={drives} applications={applications} onNavigate={setCurrentView} onExportCSV={handleExportCSV} />}
              {currentView === 'Analytics' && <OfficerOverview analytics={analytics} departmentStats={departmentStats} drives={drives} applications={applications} onNavigate={setCurrentView} onExportCSV={handleExportCSV} />}
            </>
          )}

          {/* Admin Role Views */}
          {user.role === 'admin' && (
            <>
              {currentView === 'Overview' && (
                <OfficerOverview
                  analytics={analytics}
                  departmentStats={departmentStats}
                  drives={drives}
                  applications={applications}
                  onNavigate={setCurrentView}
                  onExportCSV={handleExportCSV}
                />
              )}
              {currentView === 'User Accounts' && (
                <UserManagement
                  users={usersList}
                  onUpdateUserStatus={handleUpdateUserStatus}
                  onVerifyStudent={handleVerifyStudentAcademic}
                  onRefresh={refreshData}
                />
              )}
              {currentView === 'Departments' && (
                <DepartmentsManagement
                  departments={departments}
                  onCreateDepartment={handleCreateDepartment}
                />
              )}
              {currentView === 'Audit Logs' && (
                <AuditLogsView logs={auditLogs} />
              )}
              {currentView === 'Placement Drives' && (
                <DrivesManagement
                  drives={drives}
                  companies={companies}
                  onCreateDrive={handleCreateDrive}
                  onCreateCompany={handleCreateCompany}
                  onPublishDrive={handlePublishDrive}
                  onCloseDrive={handleCloseDrive}
                  onDeleteDrive={handleDeleteDrive}
                  onRefresh={refreshData}
                />
              )}
              {currentView === 'Attendance Sessions' && <AttendanceSessionsView />}
              {currentView === 'Mock Interview Management' && <MockInterviewManagement />}
              {currentView === 'Analytics' && (
                <OfficerOverview
                  analytics={analytics}
                  departmentStats={departmentStats}
                  drives={drives}
                  applications={applications}
                  onNavigate={setCurrentView}
                  onExportCSV={handleExportCSV}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Real-time Notifications Slide-Over Drawer */}
      <NotificationDrawer
        isOpen={showNotifications}
        notifications={unreadNotifications}
        onClose={() => setShowNotifications(false)}
        onMarkAllRead={async () => {
          await api.markAllNotificationsRead()
          setUnreadNotifications([])
          notify('All notifications marked as read', 'info')
        }}
        onMarkRead={async (id) => {
          await api.markNotificationRead(id)
          setUnreadNotifications((prev) => prev.filter((n) => (n._id || n.id) !== id))
        }}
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
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
