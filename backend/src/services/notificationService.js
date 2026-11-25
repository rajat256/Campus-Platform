import Notification from '../models/Notification.js'

export async function createNotification({ recipient, title, message, type = 'system', link = '' }) {
  try {
    const notification = await Notification.create({
      recipient,
      title,
      message,
      type,
      link,
      isRead: false
    })
    return notification
  } catch (error) {
    console.error('Failed to create notification:', error.message)
    return null
  }
}

export async function notifyAndEmit(io, { recipient, title, message, type = 'system', link = '' }) {
  const notif = await createNotification({ recipient, title, message, type, link })
  if (io && recipient && notif) {
    io.to(`user:${recipient}`).emit('notification:new', notif)
  }
  return notif
}

export async function createBulkNotifications(notifications = [], io = null) {
  if (!notifications.length) return []
  try {
    const created = await Notification.insertMany(notifications)
    if (io) {
      created.forEach(n => {
        io.to(`user:${n.recipient}`).emit('notification:new', n)
      })
    }
    return created
  } catch (error) {
    console.error('Failed to create bulk notifications:', error.message)
    return []
  }
}

export async function getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false } = {}) {
  const query = { recipient: userId }
  if (unreadOnly) query.isRead = false

  const skip = (Math.max(1, page) - 1) * limit
  const [notifications, total] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(query)
  ])

  return { notifications, total }
}

export async function markAsRead(notificationId, userId) {
  return Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  )
}

export async function markAllAsRead(userId) {
  const res = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true, readAt: new Date() }
  )
  return res.modifiedCount
}

export default {
  createNotification,
  notifyAndEmit,
  createBulkNotifications,
  getUserNotifications,
  markAsRead,
  markAllAsRead
}
