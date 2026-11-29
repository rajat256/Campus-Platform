/**
 * Pure server-side eligibility evaluation engine.
 * Never trust client-provided eligibility status.
 */
export function checkEligibility(studentProfile, drive) {
  const reasons = []

  if (!studentProfile) {
    return {
      isEligible: false,
      reasons: ['Student profile is incomplete or missing.']
    }
  }

  if (!drive) {
    return {
      isEligible: false,
      reasons: ['Placement drive not found.']
    }
  }

  // 1. Academic Verification
  if (!studentProfile.isAcademicVerified) {
    reasons.push('Academic records are pending verification by the placement department.')
  }

  // 2. Minimum CGPA
  const minCgpa = drive.eligibility?.minimumCgpa ?? 0
  const studentCgpa = studentProfile.cgpa ?? 0
  if (studentCgpa < minCgpa) {
    reasons.push(`CGPA (${studentCgpa}) is below the required minimum of ${minCgpa}.`)
  }

  // 3. Maximum Active Backlogs
  const maxBacklogs = drive.eligibility?.maximumBacklogs ?? 0
  const studentBacklogs = studentProfile.activeBacklogs ?? 0
  if (studentBacklogs > maxBacklogs) {
    reasons.push(`Active backlogs (${studentBacklogs}) exceed the allowed maximum of ${maxBacklogs}.`)
  }

  const allowedBranches = drive.eligibility?.allowedBranches || []
  if (allowedBranches.length > 0) {
    const department = studentProfile.department
    const studentBranches = [
      studentProfile.branch,
      department?.code,
      department?.name
    ].filter(Boolean).map((branch) => String(branch).trim().toLowerCase())
    const matchesBranch = allowedBranches.some((branch) =>
      studentBranches.includes(String(branch).trim().toLowerCase())
    )
    if (!matchesBranch) {
      reasons.push('Your branch is not eligible for this placement drive.')
    }
  }

  // 4. Eligible Departments / Branches
  const eligibleDepts = drive.eligibility?.departments || []
  if (eligibleDepts.length > 0) {
    const studentDeptId = studentProfile.department?._id?.toString() || studentProfile.department?.toString()
    const matchesDept = eligibleDepts.some(d => (d._id ? d._id.toString() : d.toString()) === studentDeptId)
    if (!matchesDept) {
      reasons.push('Your department is not eligible for this placement drive.')
    }
  }

  // 5. Eligible Graduation Batches
  const eligibleBatches = drive.eligibility?.graduationBatches || []
  if (eligibleBatches.length > 0) {
    if (!eligibleBatches.includes(Number(studentProfile.graduationBatch))) {
      reasons.push(`Graduation batch (${studentProfile.graduationBatch}) is not eligible for this drive.`)
    }
  }

  // 6. Application Deadline
  if (drive.deadline && new Date() > new Date(drive.deadline)) {
    reasons.push('The application deadline for this drive has already passed.')
  }

  // 7. Drive Status
  if (drive.status && !['published', 'open'].includes(drive.status)) {
    reasons.push(`This drive is currently ${drive.status} and not accepting applications.`)
  }

  return {
    isEligible: reasons.length === 0,
    reasons
  }
}

export default { checkEligibility }
