import { getUserNotifications, markAsRead, markAllAsRead } from '../services/notificationService.js'
import Notification from '../models/Notification.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import {
  AppError,
  createPaginationMetadata,
  parsePaginationParams,
  successResponse
} from '../utils/apiResponse.js'
import { parseQueryValue } from '../utils/query.js'

export async function getNotifications(req, res, next) {
  try {
    const { page, limit, skip } = parsePaginationParams(req.query, { defaultLimit: 20 })
    const unreadOnlyValue = parseQueryValue(req.query.unreadOnly, { field: 'unreadOnly', maxLength: 5 })
    if (unreadOnlyValue !== undefined && !['true', 'false'].includes(unreadOnlyValue)) {
      throw new AppError('unreadOnly must be true or false.', 400)
    }
    const unreadOnly = unreadOnlyValue === 'true'

    if (!isDatabaseConnected()) {
      const userNotifs = store.notifications.filter((n) => (
        n.recipient === (req.user._id || req.user.id) && (!unreadOnly || !n.isRead)
      )).sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0))
      const total = userNotifs.length
      return successResponse(res, {
        notifications: userNotifs.slice(skip, skip + limit),
        total,
        unreadCount: store.notifications.filter((n) => (
          n.recipient === (req.user._id || req.user.id) && !n.isRead
        )).length,
        pagination: createPaginationMetadata(page, limit, total)
      })
    }

    const result = await getUserNotifications(req.user._id, {
      page,
      limit,
      unreadOnly
    })

    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false
    })

    return successResponse(res, {
      notifications: result.notifications,
      total: result.total,
      unreadCount,
      pagination: result.pagination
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
