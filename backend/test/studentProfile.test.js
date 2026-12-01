import test from 'node:test'
import assert from 'node:assert/strict'
import { getProfile, updateProfile } from '../src/controllers/studentController.js'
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

test('in-memory demo student starts without preloaded projects', () => {
  const demoStudent = store.users.find((user) => user._id === 'user-arjun')

  assert.deepEqual(demoStudent.projects, [])
})

test('student profile updates persist empty collections and department selection', async () => {
  const previousUsers = store.users
  const student = {
    _id: 'student-profile-test',
    role: 'student',
    isAcademicVerified: false,
    cgpa: 7.5,
    department: { code: 'CSE' },
    passwordHash: 'secret-hash',
    mfaSecret: 'encrypted-secret',
    pendingMfaSecret: 'pending-secret',
    passwordResetToken: 'reset-token'
  }
  store.users = [student]

  try {
    const response = createResponse()
    await updateProfile({
      user: student,
      body: {
        skills: [],
        programmingLanguages: [],
        projects: [],
        departmentCode: 'IT',
        branch: 'Information Technology',
        cgpa: 8.2
      }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.doesNotMatch(JSON.stringify(response.body), /secret-hash|encrypted-secret|pending-secret|reset-token/)
    assert.deepEqual(student.skills, [])
    assert.deepEqual(student.programmingLanguages, [])
    assert.deepEqual(student.projects, [])
    assert.equal(student.department.code, 'IT')
    assert.equal(student.branch, 'Information Technology')
    assert.equal(student.cgpa, 8.2)
  } finally {
    store.users = previousUsers
  }
})

test('student profile responses omit password and authentication secrets in memory mode', async () => {
  const previousUsers = store.users
  const student = {
    _id: 'student-sensitive-profile-test',
    id: 'student-sensitive-profile-test',
    role: 'student',
    name: 'Private Student',
    email: 'private@example.edu',
    passwordHash: 'secret-hash',
    mfaSecret: 'encrypted-secret',
    pendingMfaSecret: 'pending-secret',
    passwordResetToken: 'reset-token'
  }
  store.users = [student]

  try {
    const response = createResponse()
    await getProfile({ user: student }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.doesNotMatch(JSON.stringify(response.body), /secret-hash|encrypted-secret|pending-secret|reset-token/)
  } finally {
    store.users = previousUsers
  }
})

test('changing verified academic records reopens placement review', async () => {
  const previousUsers = store.users
  const previousDepartments = store.departments
  const verifiedAt = '2026-10-12T10:00:00.000Z'
  const student = {
    _id: 'verified-student-profile-test',
    role: 'student',
    name: 'Existing Student',
    phone: '5551234',
    collegeName: 'Existing College',
    isAcademicVerified: true,
    verifiedBy: 'placement-officer-1',
    verifiedAt,
    cgpa: 7.5,
    activeBacklogs: 0,
    historicalBacklogs: 1,
    graduationBatch: 2027,
    departmentCode: 'CSE',
    branch: 'Computer Science & Engineering',
    profile: {
      isAcademicVerified: true,
      verifiedBy: 'placement-officer-1',
      verifiedAt,
      cgpa: 7.5,
      activeBacklogs: 0,
      historicalBacklogs: 1,
      graduationBatch: 2027,
      department: { _id: 'dept-cse', code: 'CSE' },
      branch: 'Computer Science & Engineering'
    }
  }
  store.users = [student]
  store.departments = [
    { _id: 'dept-cse', code: 'CSE', name: 'Computer Science & Engineering' },
    { _id: 'dept-it', code: 'IT', name: 'Information Technology' }
  ]

  try {
    const response = createResponse()
    await updateProfile({
      user: student,
      body: {
        name: 'Updated Student',
        phone: '',
        collegeName: 'Updated College',
        cgpa: 9.5,
        activeBacklogs: 2,
        historicalBacklogs: 3,
        graduationBatch: 2028,
        departmentCode: 'IT',
        branch: 'Information Technology'
      }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.equal(student.name, 'Updated Student')
    assert.equal(student.phone, '')
    assert.equal(student.collegeName, 'Updated College')
    assert.equal(student.cgpa, 9.5)
    assert.equal(student.activeBacklogs, 2)
    assert.equal(student.historicalBacklogs, 3)
    assert.equal(student.graduationBatch, 2028)
    assert.equal(student.departmentCode, 'IT')
    assert.equal(student.branch, 'Information Technology')
    assert.equal(student.isAcademicVerified, false)
    assert.equal(student.verifiedBy, null)
    assert.equal(student.verifiedAt, null)
    assert.equal(student.profile.isAcademicVerified, false)
    assert.equal(student.profile.cgpa, 9.5)
    assert.equal(student.profile.department.code, 'IT')
    assert.match(response.body.message, /pending placement department review/)
  } finally {
    store.users = previousUsers
    store.departments = previousDepartments
  }
})

test('saving unchanged academic details keeps existing verification', async () => {
  const previousUsers = store.users
  const verifiedAt = '2026-10-12T10:00:00.000Z'
  const student = {
    _id: 'unchanged-verified-student-profile-test',
    role: 'student',
    name: 'Existing Student',
    isAcademicVerified: true,
    verifiedBy: 'placement-officer-1',
    verifiedAt,
    cgpa: 7.5,
    activeBacklogs: 0,
    historicalBacklogs: 1,
    graduationBatch: 2027,
    departmentCode: 'CSE',
    branch: 'Computer Science & Engineering'
  }
  store.users = [student]

  try {
    const response = createResponse()
    await updateProfile({
      user: student,
      body: {
        name: 'Updated Student',
        cgpa: 7.5,
        activeBacklogs: 0,
        historicalBacklogs: 1,
        graduationBatch: 2027,
        departmentCode: 'CSE',
        branch: 'Computer Science & Engineering'
      }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.equal(student.name, 'Updated Student')
    assert.equal(student.isAcademicVerified, true)
    assert.equal(student.verifiedBy, 'placement-officer-1')
    assert.equal(student.verifiedAt, verifiedAt)
  } finally {
    store.users = previousUsers
  }
})
