import { getUserNotifications, markAsRead, markAllAsRead } from '../services/notificationService.js'
import Notification from '../models/Notification.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { AppError, successResponse } from '../utils/apiResponse.js'

export async function getNotifications(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const userNotifs = store.notifications.filter((n) => n.recipient === (req.user._id || req.user.id))
      return successResponse(res, {
        notifications: userNotifs,
        total: userNotifs.length,
        unreadCount: userNotifs.filter((n) => !n.isRead).length
      })
    }

    const { page = 1, limit = 20, unreadOnly } = req.query
    const result = await getUserNotifications(req.user._id, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      unreadOnly: unreadOnly === 'true'
    })

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    })

    return successResponse(res, {
      notifications: result.notifications,
      total: result.total,
      unreadCount
    })
  } catch (err) {
    next(err)
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      const notif = store.notifications.find((n) => n._id === req.params.id)
      if (notif) notif.isRead = true
      return successResponse(res, { notification: notif }, 'Notification marked as read')
    }

    const notification = await markAsRead(req.params.id, req.user._id)
    return successResponse(res, { notification }, 'Notification marked as read')
  } catch (err) {
    next(err)
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    if (!isDatabaseConnected()) {
      store.notifications.forEach((n) => { n.isRead = true })
      return successResponse(res, { count: store.notifications.length }, 'All notifications marked as read')
    }

    const count = await markAllAsRead(req.user._id)
    return successResponse(res, { count }, 'All notifications marked as read')
  } catch (err) {
    next(err)
  }
}

export default {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead
}
