import cron from 'node-cron'
import PlacementDrive from '../models/PlacementDrive.js'
import StudentProfile from '../models/StudentProfile.js'
import Notification from '../models/Notification.js'

export function startDeadlineReminderJob(io) {
  // Runs every hour at minute 0
  const task = cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date()

      // 1. Auto-close expired drives
      const expiredDrives = await PlacementDrive.find({
        status: { $in: ['published', 'open'] },
        deadline: { $lt: now }
      })

      for (const drive of expiredDrives) {
        drive.status = 'closed'
        drive.closedAt = now
        await drive.save()
        if (io) {
          io.emit('drive:status_changed', { driveId: drive._id, status: 'closed' })
        }
      }

      // 2. Look for drives expiring in roughly 24 hours (23 to 25 hours window)
      const in23h = new Date(now.getTime() + 23 * 60 * 60 * 1000)
      const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000)

      const impendingDrives = await PlacementDrive.find({
        status: { $in: ['published', 'open'] },
        deadline: { $gte: in23h, $lte: in25h }
      }).populate('company', 'name')

      for (const drive of impendingDrives) {
        // Find eligible students who might not have applied yet
        const query = {}
        if (drive.eligibility?.graduationBatches?.length) {
          query.graduationBatch = { $in: drive.eligibility.graduationBatches }
        }
        if (drive.eligibility?.departments?.length) {
          query.department = { $in: drive.eligibility.departments }
        }

        const eligibleProfiles = await StudentProfile.find(query).select('user')
        for (const profile of eligibleProfiles) {
          // Check if notification already sent in last 24h
          const existing = await Notification.findOne({
            recipient: profile.user,
            type: 'deadline_reminder',
            link: `/drives/${drive._id}`,
            createdAt: { $gte: in23h }
          })

          if (!existing) {
            const notif = await Notification.create({
              recipient: profile.user,
              title: `Deadline Alert: ${drive.title}`,
              message: `Application deadline for ${drive.company?.name || 'Drive'} closes in less than 24 hours!`,
              type: 'deadline_reminder',
              link: `/drives/${drive._id}`
            })

            if (io) {
              io.to(`user:${profile.user}`).emit('notification:new', notif)
            }
          }
        }
      }
    } catch (err) {
      console.error('Error running deadline reminder cron:', err.message)
    }
  })

  return task
}

export default { startDeadlineReminderJob }
