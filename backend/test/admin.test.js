import test from 'node:test'
import assert from 'node:assert/strict'
import { getUsers, verifyStudentAcademic } from '../src/controllers/adminController.js'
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
      cgpa: 8.1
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

    const usersResponse = createResponse()
    await getUsers({ query: {} }, usersResponse, (error) => { throw error })
    assert.equal(usersResponse.body.data[0].profile.isAcademicVerified, true)
    assert.equal(usersResponse.body.data[0].profile.cgpa, 8.1)
  } finally {
    store.users = previousUsers
  }
})
