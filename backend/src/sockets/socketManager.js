import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { JWT_SECRET } from '../config/secrets.js'

/**
 * Socket.IO Manager for real-time room handling and event broadcasting.
 */
export function initializeSocket(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token
    if (typeof token !== 'string' || !token) {
      return next(new Error('Authentication required'))
    }

    let decoded
    try {
      decoded = jwt.verify(token, JWT_SECRET)
    } catch {
      return next(new Error('Invalid or expired token'))
    }
    if (!decoded || typeof decoded !== 'object' || !decoded.sub || decoded.mfaPending) {
      return next(new Error('Invalid token'))
    }

    try {
      const user = isDatabaseConnected()
        ? await User.findById(decoded.sub)
        : store.users.find((item) => (item._id || item.id) === decoded.sub)
      if (!user || user.isActive === false) {
        return next(new Error('Account is unavailable'))
      }

      socket.data.authenticatedUser = {
        id: String(user._id || user.id),
        role: user.role
      }
      return next()
    } catch (error) {
      return next(error)
    }
  })

  io.on('connection', (socket) => {
    const { id, role } = socket.data.authenticatedUser
    socket.join(`user:${id}`)
    if (['student', 'placement_officer', 'recruiter', 'faculty_mentor', 'admin'].includes(role)) {
      socket.join(`role:${role}`)
    }

    socket.on('notifications:subscribe', () => {
      socket.join(`user:${id}`)
    })

    socket.on('notifications:unsubscribe', () => {
      socket.leave(`user:${id}`)
    })

    socket.on('role:subscribe', (requestedRole) => {
      if (requestedRole === role) {
        socket.join(`role:${role}`)
      }
    })

    socket.on('disconnect', () => {
      // Clean teardown handled by socket.io automatically
    })
  })
}

export function emitToUser(io, userId, event, data) {
  if (io && userId) {
    io.to(`user:${userId}`).emit(event, data)
  }
}

export function emitToRole(io, role, event, data) {
  if (io && role) {
    io.to(`role:${role}`).emit(event, data)
  }
}

export default { initializeSocket, emitToUser, emitToRole }
