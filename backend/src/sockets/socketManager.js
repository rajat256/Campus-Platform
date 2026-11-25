/**
 * Socket.IO Manager for real-time room handling and event broadcasting.
 */
export function initializeSocket(io) {
  io.on('connection', (socket) => {
    // User subscribes to private notification room
    socket.on('notifications:subscribe', (userId) => {
      if (typeof userId === 'string' && userId.trim()) {
        socket.join(`user:${userId.trim()}`)
      }
    })

    socket.on('notifications:unsubscribe', (userId) => {
      if (typeof userId === 'string' && userId.trim()) {
        socket.leave(`user:${userId.trim()}`)
      }
    })

    // Role-based broadcast room
    socket.on('role:subscribe', (role) => {
      if (['student', 'placement_officer', 'admin'].includes(role)) {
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
