import { io } from 'socket.io-client'

const socket = io(import.meta.env.VITE_SOCKET_URL || undefined, {
  autoConnect: false,
  withCredentials: true
})

export function connectRealtime(userId, userRole, callbacks = {}) {
  const token = localStorage.getItem('campusconnect_token')
  if (!userId || !token) return () => {}

  socket.auth = { token }
  socket.connect()
  socket.emit('notifications:subscribe', userId)
  if (userRole) {
    socket.emit('role:subscribe', userRole)
  }

  if (callbacks.onNotification) {
    socket.on('notification:new', callbacks.onNotification)
  }
  if (callbacks.onDrivePublished) {
    socket.on('drive:published', callbacks.onDrivePublished)
  }
  if (callbacks.onDriveStatusChanged) {
    socket.on('drive:status_changed', callbacks.onDriveStatusChanged)
  }
  if (callbacks.onApplicationUpdated) {
    socket.on('application:updated', callbacks.onApplicationUpdated)
  }

  return () => {
    socket.emit('notifications:unsubscribe', userId)
    socket.off('notification:new')
    socket.off('drive:published')
    socket.off('drive:status_changed')
    socket.off('application:updated')
    socket.disconnect()
  }
}

export default { connectRealtime, socket }
