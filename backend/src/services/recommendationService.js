export function calculateOpportunityMatch(profile, drive) {
  const studentSkills = [
    ...(profile?.skills || []),
    ...(profile?.programmingLanguages || [])
  ].map(skill => String(skill).toLowerCase().trim()).filter(Boolean)

  const requiredSkills = (drive?.eligibility?.requiredSkills || []).map(skill => String(skill).toLowerCase().trim()).filter(Boolean)
  const matchedSkills = requiredSkills.filter(skill =>
    studentSkills.some(studentSkill => studentSkill === skill || studentSkill.includes(skill) || skill.includes(studentSkill))
  )

  const skillScore = requiredSkills.length ? (matchedSkills.length / requiredSkills.length) * 45 : 25
  const cgpa = Number(profile?.cgpa || 0)
  const minimumCgpa = Number(drive?.eligibility?.minimumCgpa || 0)
  const academicScore = minimumCgpa === 0 || cgpa >= minimumCgpa ? 25 : 5
  const projectCount = (profile?.projects || []).length
  const experienceCount = (profile?.experience || []).length + (profile?.internships || []).length
  const experienceScore = Math.min(15, projectCount * 3 + experienceCount * 4)
  const readiness = Number(profile?.readinessScore || 0)
  const readinessScore = readiness * 0.15

  const preferences = profile?.careerPreferences || {}
  const preferredTypes = (preferences.employmentTypes || []).map(value => String(value).toLowerCase())
  const preferredLocations = (preferences.preferredLocations || []).map(value => String(value).toLowerCase())
  let preferenceScore = 0
  if (preferredTypes.length && preferredTypes.includes(String(drive?.employmentType || '').toLowerCase())) preferenceScore += 5
  if (preferredLocations.length && preferredLocations.includes(String(drive?.jobLocation || '').toLowerCase())) preferenceScore += 5

  const score = Math.round(Math.min(100, skillScore + academicScore + experienceScore + readinessScore + preferenceScore))
  return {
    score,
    label: score >= 80 ? 'Excellent match' : score >= 60 ? 'Good match' : score >= 40 ? 'Partial match' : 'Low match',
    factors: {
      skills: matchedSkills,
      missingSkills: requiredSkills.filter(skill => !matchedSkills.includes(skill)),
      skillScore: Math.round(skillScore),
      academicScore,
      experienceScore,
      readinessScore: Math.round(readinessScore),
      preferenceScore
    }
  }
}
