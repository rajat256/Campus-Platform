import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateOpportunityMatch } from '../src/services/recommendationService.js'
import { checkEligibility } from '../src/services/eligibilityEngine.js'

test('recommendation favors matching skills, projects, and academic fit', () => {
  const profile = {
    cgpa: 8.5,
    skills: ['React', 'Node.js'],
    programmingLanguages: ['JavaScript'],
    projects: [{ title: 'Portal' }, { title: 'API' }],
    experience: [],
    internships: [],
    readinessScore: 80
  }
  const drive = {
    employmentType: 'Full-time',
    eligibility: {
      minimumCgpa: 7,
      requiredSkills: ['React', 'Node.js', 'MongoDB']
    }
  }
  const result = calculateOpportunityMatch(profile, drive)
  assert.equal(result.score >= 60, true)
  assert.deepEqual(result.factors.skills, ['react', 'node.js'])
  assert.deepEqual(result.factors.missingSkills, ['mongodb'])
})

test('eligibility rejects below-minimum CGPA and backlogs', () => {
  const profile = {
    isAcademicVerified: true,
    cgpa: 5.5,
    activeBacklogs: 2,
    graduationBatch: 2027,
    department: { _id: 'cse' }
  }
  const drive = {
    eligibility: {
      minimumCgpa: 7,
      maximumBacklogs: 0,
      departments: [],
      graduationBatches: []
    },
    deadline: new Date(Date.now() + 86400000),
    status: 'open'
  }
  const result = checkEligibility(profile, drive)
  assert.equal(result.isEligible, false)
  assert.equal(result.reasons.length >= 2, true)
})
