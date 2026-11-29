import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import PlacementDrive from '../src/models/PlacementDrive.js'
import { archiveDrive, getDrives } from '../src/controllers/driveController.js'
import { submitApplication } from '../src/controllers/studentController.js'
import { checkEligibility } from '../src/services/eligibilityEngine.js'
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

test('placement drive schema accepts the form employment type and required description', () => {
  const drive = new PlacementDrive({
    company: new mongoose.Types.ObjectId(),
    title: 'Software Engineer',
    description: 'Build software products.',
    employmentType: 'Full-time',
    deadline: new Date(Date.now() + 86400000),
    createdBy: new mongoose.Types.ObjectId()
  })

  assert.equal(drive.validateSync(), undefined)
})

test('placement drive eligibility enforces the selected branch', () => {
  const drive = {
    eligibility: {
      minimumCgpa: 7,
      maximumBacklogs: 0,
      allowedBranches: ['CSE'],
      graduationBatches: [2027]
    },
    deadline: new Date(Date.now() + 86400000),
    status: 'published'
  }
  const profile = {
    isAcademicVerified: true,
    cgpa: 8,
    activeBacklogs: 0,
    graduationBatch: 2027,
    branch: 'Computer Science and Engineering',
    department: { code: 'CSE' }
  }

  assert.equal(checkEligibility(profile, drive).isEligible, true)
  assert.equal(
    checkEligibility({ ...profile, branch: 'Electronics', department: { code: 'ECE' } }, drive)
      .reasons.includes('Your branch is not eligible for this placement drive.'),
    true
  )
})

test('removing a placement drive archives it and hides it from active listings', async () => {
  const previousDrives = store.drives
  store.drives = [
    { _id: 'drive-remove', title: 'Archived Drive', status: 'published' },
    { _id: 'drive-keep', title: 'Active Drive', status: 'published' }
  ]

  try {
    const removeResponse = createResponse()
    await archiveDrive({ params: { id: 'drive-remove' } }, removeResponse, (error) => { throw error })
    assert.equal(removeResponse.statusCode, 200)
    assert.equal(store.drives[0].status, 'cancelled')
    assert.ok(store.drives[0].archivedAt)

    const listResponse = createResponse()
    await getDrives({ query: {}, user: { role: 'placement_officer' } }, listResponse, (error) => { throw error })
    assert.deepEqual(listResponse.body.data.map((drive) => drive._id), ['drive-keep'])
  } finally {
    store.drives = previousDrives
  }
})

test('students cannot apply to an archived placement drive', async () => {
  const previousDrives = store.drives
  const previousApplications = store.applications
  store.drives = [{ _id: 'drive-archived', title: 'Archived Drive', status: 'cancelled', archivedAt: new Date().toISOString() }]
  store.applications = []
  let applicationError

  try {
    await submitApplication(
      { body: { driveId: 'drive-archived' }, user: { _id: 'test-student' } },
      createResponse(),
      (error) => { applicationError = error }
    )
    assert.equal(applicationError?.statusCode, 400)
    assert.equal(store.applications.length, 0)
  } finally {
    store.drives = previousDrives
    store.applications = previousApplications
  }
})
