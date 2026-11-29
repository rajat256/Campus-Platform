import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import PlacementDrive from '../src/models/PlacementDrive.js'
import { checkEligibility } from '../src/services/eligibilityEngine.js'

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
