import test from 'node:test'
import assert from 'node:assert/strict'
import { getUsers, updateUserStatus, verifyStudentAcademic } from '../src/controllers/adminController.js'
import { store } from '../src/store.js'

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
}

test('admin can verify a student and see the updated status in the user directory', async () => {
  const previousUsers = store.users
  store.users = [
    {
      _id: 'student-pending',
      id: 'student-pending',
      name: 'Pending Student',
      email: 'pending@example.edu',
      role: 'student',
      isActive: true,
      isAcademicVerified: false,
      rollNumber: 'CSE2024001',
      collegeName: 'Engineering College',
      department: { _id: 'dept-cse', name: 'Computer Science & Engineering', code: 'CSE' },
      branch: 'Computer Science & Engineering',
      graduationBatch: 2027,
      currentSemester: 6,
      cgpa: 8.1,
      activeBacklogs: 0,
      historicalBacklogs: 1,
      passwordHash: 'secret-hash',
      mfaSecret: 'encrypted-secret',
      pendingMfaSecret: 'pending-secret',
      passwordResetToken: 'reset-token'
    }
  ]

  try {
    const verifyResponse = createResponse()
    await verifyStudentAcademic({
      params: { id: 'student-pending' },
      user: { _id: 'admin-1' }
    }, verifyResponse, (error) => { throw error })

    assert.equal(verifyResponse.statusCode, 200)
    assert.equal(verifyResponse.body.data.user.isAcademicVerified, true)
    assert.equal(verifyResponse.body.data.user.verifiedBy, 'admin-1')
    assert.doesNotMatch(JSON.stringify(verifyResponse.body), /secret-hash|encrypted-secret|pending-secret|reset-token/)

    const usersResponse = createResponse()
    await getUsers({ query: {} }, usersResponse, (error) => { throw error })
    assert.equal(usersResponse.body.data[0].profile.isAcademicVerified, true)
    assert.equal(usersResponse.body.data[0].profile.cgpa, 8.1)
    assert.equal(usersResponse.body.data[0].profile.rollNumber, 'CSE2024001')
    assert.equal(usersResponse.body.data[0].profile.department.code, 'CSE')
    assert.equal(usersResponse.body.data[0].profile.graduationBatch, 2027)
    assert.equal(usersResponse.body.data[0].profile.activeBacklogs, 0)
    assert.doesNotMatch(JSON.stringify(usersResponse.body), /secret-hash|encrypted-secret|pending-secret|reset-token/)
  } finally {
    store.users = previousUsers
  }
})

test('admin user status responses omit authentication secrets in memory mode', async () => {
  const previousUsers = store.users
  store.users = [{
    _id: 'sensitive-status-user',
    id: 'sensitive-status-user',
    name: 'Sensitive User',
    role: 'student',
    isActive: true,
    passwordHash: 'secret-hash',
    mfaSecret: 'encrypted-secret',
    pendingMfaSecret: 'pending-secret',
    passwordResetToken: 'reset-token'
  }]

  try {
    const response = createResponse()
    await updateUserStatus({
      params: { id: 'sensitive-status-user' },
      body: { isActive: false }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.doesNotMatch(JSON.stringify(response.body), /secret-hash|encrypted-secret|pending-secret|reset-token/)
  } finally {
    store.users = previousUsers
  }
})
