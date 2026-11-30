import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import nodemailer from 'nodemailer'
import { createPaginationMetadata, parsePaginationParams } from '../utils/response.js'

async function sendEmailNotification(recipientId, title, message) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return
  try {
    let recipient
    if (isDatabaseConnected()) {
      recipient = await User.findById(recipientId).select('email name')
    } else {
      recipient = store.users.find(user => (user._id || user.id) === recipientId)
    }
    if (!recipient?.email) return
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipient.email,
      subject: title,
      text: message,
      html: `<p>${message}</p>`
    })
  } catch (error) {
    console.error('Failed to send email notification:', error.message)
  }
}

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
  await sendEmailNotification(recipient, title, message)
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
    await Promise.all(created.map(n => sendEmailNotification(n.recipient, n.title, n.message)))
    return created
  } catch (error) {
    console.error('Failed to create bulk notifications:', error.message)
    return []
  }
}

export async function getUserNotifications(userId, { page = 1, limit = 20, unreadOnly = false } = {}) {
  const query = { recipient: userId }
  if (unreadOnly) query.isRead = false

  const pagination = parsePaginationParams({ page, limit }, { defaultLimit: 20 })
  const [notifications, total] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Notification.countDocuments(query)
  ])

  return {
    notifications,
    total,
    pagination: createPaginationMetadata(pagination.page, pagination.limit, total)
  }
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
