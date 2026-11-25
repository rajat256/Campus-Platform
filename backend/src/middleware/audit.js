import AuditLog from '../models/AuditLog.js'

export async function createAuditLog({ action, performedBy, targetModel, targetId, previousState = null, newState = null, req = null }) {
  try {
    const ipAddress = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || ''
    const userAgent = req?.headers['user-agent'] || ''

    await AuditLog.create({
      action,
      performedBy,
      targetModel,
      targetId,
      previousState,
      newState,
      ipAddress,
      userAgent
    })
  } catch (err) {
    console.error('Failed to create audit log:', err.message)
  }
}

export default { createAuditLog }
