import InterviewRound from '../models/InterviewRound.js'
import PlacementDrive from '../models/PlacementDrive.js'
import Application from '../models/Application.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import { notifyAndEmit } from '../services/notificationService.js'
import { AppError, successResponse } from '../utils/apiResponse.js'
import { toSafeUser } from '../utils/safeUser.js'

export async function getRounds(req, res, next) {
  try {
    const { driveId } = req.params

    if (!isDatabaseConnected()) {
      if (!store.rounds) {
        store.rounds = [
          {
            _id: 'round-1',
            id: 'round-1',
            drive: driveId,
            roundNumber: 1,
            name: 'Online Coding Assessment',
            type: 'coding',
            scheduledDate: new Date(Date.now() + 7 * 86400000).toISOString(),
            isCompleted: false,
            candidates: [{ student: { name: 'Arjun Rao', email: 'arjun@campusconnect.edu' }, attendance: 'present', result: 'qualified' }]
          }
        ]
      }
      return successResponse(res, { rounds: store.rounds.filter((r) => r.drive === driveId) })
    }

    const rounds = await InterviewRound.find({ drive: driveId })
      .populate('candidates.student', 'name email phone avatarUrl')
      .sort({ roundNumber: 1 })

    return successResponse(res, { rounds })
  } catch (err) {
    next(err)
  }
}

export async function createRound(req, res, next) {
  try {
    const { driveId, name, type, venue, scheduledDate } = req.body

    if (!isDatabaseConnected()) {
      if (!store.rounds) store.rounds = []
      const newRound = {
        _id: createId('round'),
        id: createId('round'),
        drive: driveId,
        roundNumber: store.rounds.length + 1,
        name: name.trim(),
        type: type || 'technical',
        venueOrMeetingUrl: venue?.trim() || '',
        scheduledDate: new Date(scheduledDate).toISOString(),
        isCompleted: false,
        candidates: []
      }
      store.rounds.push(newRound)
      return successResponse(res, { round: newRound }, 'Interview round created', 201)
    }

    const drive = await PlacementDrive.findById(driveId)
    if (!drive) throw new AppError('Placement drive not found.', 404)

    const existingRounds = await InterviewRound.countDocuments({ drive: driveId })
    const roundNumber = existingRounds + 1

    const round = await InterviewRound.create({
      drive: driveId,
      roundNumber,
      name: name.trim(),
      type: type || 'technical',
      venueOrMeetingUrl: venue?.trim() || '',
      scheduledDate: new Date(scheduledDate),
      candidates: [],
      isCompleted: false
    })

    return successResponse(res, { round }, 'Interview round created', 201)
  } catch (err) {
    next(err)
  }
}

export async function updateRound(req, res, next) {
  try {
    const editableFields = ['name', 'type', 'scheduledDate', 'venueOrMeetingUrl', 'instructions']
    const updates = Object.fromEntries(
      editableFields
        .filter((field) => Object.hasOwn(req.body, field))
        .map((field) => [field, req.body[field]])
    )

    if (!isDatabaseConnected()) {
      const round = (store.rounds || []).find((r) => (r._id || r.id) === req.params.id)
      if (!round) throw new AppError('Interview round not found.', 404)
      Object.assign(round, updates)
      return successResponse(res, { round }, 'Round updated')
    }

    const round = await InterviewRound.findById(req.params.id)
    if (!round) throw new AppError('Interview round not found.', 404)
    Object.assign(round, updates)
    await round.save()

    return successResponse(res, { round }, 'Round updated')
  } catch (err) {
    next(err)
  }
}

export async function addCandidatesToRound(req, res, next) {
  try {
    const { applicationIds } = req.body
    const roundId = req.params.roundId || req.params.id

    if (!isDatabaseConnected()) {
      const round = (store.rounds || []).find((r) => (r._id || r.id) === roundId)
      if (!round) throw new AppError('Interview round not found.', 404)
      if (!round.candidates) round.candidates = []

      const matchedApps = (store.applications || []).filter((a) => applicationIds.includes(a._id || a.id))
      matchedApps.forEach((app) => {
        const storedStudent = app.student && typeof app.student === 'object'
          ? app.student
          : store.users.find((user) => (user._id || user.id) === app.student)
        const studentObj = toSafeUser(storedStudent || { name: 'Student Candidate', email: 'student@campusconnect.edu' })
        if (!round.candidates.some((c) => c.student?._id === studentObj._id || c.student === studentObj._id)) {
          round.candidates.push({
            _id: createId('cand'),
            id: createId('cand'),
            student: studentObj,
            application: app._id || app.id,
            attendance: 'scheduled',
            result: 'pending',
            score: null,
            feedback: ''
          })
        }
      })

      return successResponse(res, { round, addedCount: matchedApps.length }, 'Candidates added to round')
    }

    const round = await InterviewRound.findById(roundId)
    if (!round) throw new AppError('Interview round not found.', 404)

    const apps = await Application.find({ _id: { $in: applicationIds } }).populate('student', 'name email phone avatarUrl')
    apps.forEach((app) => {
      round.candidates.push({
        student: app.student,
        application: app._id,
        attendance: 'scheduled',
        result: 'pending'
      })
    })

    await round.save()
    return successResponse(res, { round, addedCount: apps.length }, 'Candidates added to round')
  } catch (err) {
    next(err)
  }
}

export async function updateCandidateResult(req, res, next) {
  try {
    const { roundId, candidateId } = req.params
    const { attendance, result, score, feedback } = req.body

    if (!isDatabaseConnected()) {
      const round = (store.rounds || []).find((r) => (r._id || r.id) === roundId)
      if (!round) throw new AppError('Round not found.', 404)
      const cand = (round.candidates || []).find((c) => (c._id || c.id) === candidateId || c.student?._id === candidateId)
      if (cand) {
        if (attendance) cand.attendance = attendance
        if (result) cand.result = result
        if (score !== undefined) cand.score = Number(score)
        if (feedback !== undefined) cand.feedback = feedback
      }
      return successResponse(res, { round, candidate: cand }, 'Candidate result recorded')
    }

    const round = await InterviewRound.findById(roundId)
    if (!round) throw new AppError('Round not found.', 404)

    const candidate = round.candidates.id(candidateId)
    if (candidate) {
      if (attendance) candidate.attendance = attendance
      if (result) candidate.result = result
      if (score !== undefined) candidate.score = Number(score)
      if (feedback !== undefined) candidate.feedback = feedback
      await round.save()
    }

    return successResponse(res, { round }, 'Candidate result recorded')
  } catch (err) {
    next(err)
  }
}

export async function completeRound(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const round = (store.rounds || []).find((r) => (r._id || r.id) === req.params.id)
      if (round) round.isCompleted = true
      return successResponse(res, { round }, 'Round completed')
    }

    const round = await InterviewRound.findById(req.params.id)
    if (!round) throw new AppError('Round not found.', 404)
    round.isCompleted = true
    round.completedAt = new Date()
    await round.save()

    return successResponse(res, { round }, 'Round completed')
  } catch (err) {
    next(err)
  }
}

export default {
  getRounds,
  createRound,
  updateRound,
  addCandidatesToRound,
  updateCandidateResult,
  completeRound
}
