import { createHash, randomInt } from 'node:crypto'
import AttendanceSession from '../models/AttendanceSession.js'
import StudentProfile from '../models/StudentProfile.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, createId } from '../store.js'
import {
  AppError,
  createPaginationMetadata,
  parsePaginationParams,
  successResponse
} from '../utils/apiResponse.js'

const hashCode = (code) => createHash('sha256').update(String(code).trim().toUpperCase()).digest('hex')

async function generateSessionCode() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = String(randomInt(0, 100000000)).padStart(8, '0')
    const codeHash = hashCode(code)
    const exists = isDatabaseConnected()
      ? await AttendanceSession.exists({ codeHash })
      : (store.attendanceSessions || []).some((session) => session.codeHash === codeHash)
    if (!exists) return { code, codeHash }
  }
  throw new AppError('Could not generate a unique attendance code. Please try again.', 503)
}

export async function listOpenSessions(req, res, next) {
  try {
    const now = new Date()
    const userId = req.user._id || req.user.id
    const pagination = parsePaginationParams(req.query, { defaultLimit: 20 })
    if (!isDatabaseConnected()) {
      const allSessions = (store.attendanceSessions || [])
        .filter((session) => (
          req.user.role === 'student'
            ? new Date(session.closesAt) > now
            : req.user.role === 'admin' || (session.createdBy?._id || session.createdBy) === userId
        ))
        .map((session) => ({
          _id: session._id,
          title: session.title,
          sessionDate: session.sessionDate,
          closesAt: session.closesAt,
          attendanceCount: session.attendance?.length || 0,
          hasAttended: req.user.role === 'student' && (session.attendance || []).some((record) =>
            String(record.student?._id || record.student) === String(userId)
          )
        }))
        .sort((left, right) => new Date(right.sessionDate) - new Date(left.sessionDate))
      const total = allSessions.length
      return successResponse(res, {
        sessions: allSessions.slice(pagination.skip, pagination.skip + pagination.limit),
        pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
      })
    }

    const filter = req.user.role === 'student' ? { closesAt: { $gt: now } } : {}
    if (req.user.role === 'placement_officer') filter.createdBy = userId
    const [sessions, total] = await Promise.all([
      AttendanceSession.find(filter)
        .select('title sessionDate closesAt attendance.student')
        .sort({ sessionDate: -1, _id: -1 })
        .skip(pagination.skip)
        .limit(pagination.limit)
        .lean(),
      AttendanceSession.countDocuments(filter)
    ])
    return successResponse(res, {
      sessions: sessions.map((session) => ({
        _id: session._id,
        title: session.title,
        sessionDate: session.sessionDate,
        closesAt: session.closesAt,
        attendanceCount: session.attendance?.length || 0,
        isOpen: session.closesAt > now,
        hasAttended: req.user.role === 'student' && (session.attendance || []).some((record) =>
          String(record.student) === String(userId)
        )
      })),
      pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
    })
  } catch (err) {
    next(err)
  }
}

export async function listAttendanceHistory(req, res, next) {
  try {
    const userId = req.user._id || req.user.id
    const pagination = parsePaginationParams(req.query, { defaultLimit: 20 })
    if (!isDatabaseConnected()) {
      const allHistory = (store.attendanceSessions || []).flatMap((session) =>
        (session.attendance || [])
          .filter((record) => (record.student?._id || record.student) === userId)
          .map((record) => ({
            _id: `${session._id}-${userId}`,
            session: { _id: session._id, title: session.title, sessionDate: session.sessionDate },
            markedAt: record.markedAt
          }))
      ).sort((a, b) => new Date(b.markedAt) - new Date(a.markedAt))
      const total = allHistory.length
      return successResponse(res, {
        history: allHistory.slice(pagination.skip, pagination.skip + pagination.limit),
        pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
      })
    }

    const filter = { 'attendance.student': userId }
    const [history, total] = await Promise.all([
      AttendanceSession.aggregate([
        { $match: filter },
        { $unwind: '$attendance' },
        { $match: { 'attendance.student': userId } },
        { $sort: { 'attendance.markedAt': -1, _id: -1 } },
        { $skip: pagination.skip },
        { $limit: pagination.limit },
        {
          $project: {
            _id: {
              $concat: [
                { $toString: '$_id' },
                '-',
                { $toString: '$attendance.student' }
              ]
            },
            session: { _id: '$_id', title: '$title', sessionDate: '$sessionDate' },
            markedAt: '$attendance.markedAt'
          }
        }
      ]),
      AttendanceSession.countDocuments(filter)
    ])

    return successResponse(res, {
      history,
      pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
    })
  } catch (err) {
    next(err)
  }
}

export async function checkIn(req, res, next) {
  try {
    const code = String(req.body.sessionCode || '').trim().toUpperCase()
    const rollNumber = String(req.body.uniqueNumber || '').trim().toUpperCase()
    if (!code || !rollNumber) throw new AppError('Session code and unique number are required.', 400)

    const userId = req.user._id || req.user.id
    if (!isDatabaseConnected()) {
      const student = store.users.find((item) => (item._id || item.id) === userId)
      const session = (store.attendanceSessions || []).find((item) => item.codeHash === hashCode(code))
      if (!session) throw new AppError('The session code is invalid.', 400)
      const now = new Date()
      if (new Date(session.sessionDate) > now) throw new AppError('This attendance session has not started yet.', 400)
      if (new Date(session.closesAt) <= now) throw new AppError('This attendance session is closed.', 400)
      const ownRollNumber = String(student?.rollNumber || '').toUpperCase()
      if (!ownRollNumber || ownRollNumber !== rollNumber) throw new AppError('The unique number does not match your student record.', 403)
      if ((session.attendance || []).some((record) => (record.student?._id || record.student) === userId)) {
        throw new AppError('Attendance has already been marked for this session.', 409)
      }

      const record = { student: userId, rollNumber: ownRollNumber, markedAt: new Date().toISOString() }
      session.attendance = [...(session.attendance || []), record]
      return successResponse(res, {
        attendance: {
          _id: `${session._id}-${userId}`,
          session: { _id: session._id, title: session.title, sessionDate: session.sessionDate },
          markedAt: record.markedAt
        }
      }, 'Attendance confirmed', 201)
    }

    const profile = await StudentProfile.findOne({ user: userId }).select('rollNumber')
    if (!profile) throw new AppError('Student profile not found.', 404)
    if (profile.rollNumber.toUpperCase() !== rollNumber) {
      throw new AppError('The unique number does not match your student record.', 403)
    }

    const session = await AttendanceSession.findOne({ codeHash: hashCode(code) }).select('+codeHash')
    if (!session) throw new AppError('The session code is invalid.', 400)
    const now = new Date()
    if (session.sessionDate > now) throw new AppError('This attendance session has not started yet.', 400)
    if (session.closesAt <= now) throw new AppError('This attendance session is closed.', 400)
    const markedAt = new Date()
    const updatedSession = await AttendanceSession.findOneAndUpdate(
      {
        _id: session._id,
        sessionDate: { $lte: markedAt },
        closesAt: { $gt: markedAt },
        'attendance.student': { $ne: userId }
      },
      { $push: { attendance: { student: userId, rollNumber: profile.rollNumber, markedAt } } },
      { new: true }
    ).select('title sessionDate')
    if (!updatedSession) {
      const alreadyMarked = await AttendanceSession.exists({
        _id: session._id,
        'attendance.student': userId
      })
      if (alreadyMarked) throw new AppError('Attendance has already been marked for this session.', 409)
      if (session.sessionDate > markedAt) throw new AppError('This attendance session has not started yet.', 400)
      throw new AppError('This attendance session is closed.', 400)
    }

    return successResponse(res, {
      attendance: {
        _id: `${updatedSession._id}-${userId}`,
        session: { _id: updatedSession._id, title: updatedSession.title, sessionDate: updatedSession.sessionDate },
        markedAt
      }
    }, 'Attendance confirmed', 201)
  } catch (err) {
    next(err)
  }
}

export async function createSession(req, res, next) {
  try {
    const title = String(req.body.title || '').trim()
    const sessionDate = new Date(req.body.sessionDate)
    const closesAt = new Date(req.body.closesAt)
    if (!title || !req.body.sessionDate || Number.isNaN(sessionDate.getTime()) || !req.body.closesAt || Number.isNaN(closesAt.getTime())) {
      throw new AppError('Session title, date, and closing time are required.', 400)
    }
    if (closesAt <= sessionDate) {
      throw new AppError('The code expiry must be after the session start time.', 400)
    }
    if (closesAt <= new Date()) throw new AppError('The closing time must be in the future.', 400)

    const { code, codeHash } = await generateSessionCode()
    const userId = req.user._id || req.user.id
    if (!isDatabaseConnected()) {
      const session = {
        _id: createId('attendance-session'),
        title,
        sessionDate: sessionDate.toISOString(),
        closesAt: closesAt.toISOString(),
        codeHash,
        createdBy: userId,
        attendance: []
      }
      store.attendanceSessions.push(session)
      return successResponse(res, {
        session: { _id: session._id, title, sessionDate: session.sessionDate, closesAt: session.closesAt },
        sessionCode: code
      }, 'Attendance session created', 201)
    }

    const session = await AttendanceSession.create({
      title,
      sessionDate,
      closesAt,
      codeHash,
      createdBy: userId
    })
    return successResponse(res, {
      session: { _id: session._id, title, sessionDate: session.sessionDate, closesAt: session.closesAt },
      sessionCode: code
    }, 'Attendance session created', 201)
  } catch (err) {
    next(err)
  }
}
