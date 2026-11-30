import 'dotenv/config'
import Announcement from '../models/Announcement.js'
import Application from '../models/Application.js'
import AttendanceSession from '../models/AttendanceSession.js'
import AuditLog from '../models/AuditLog.js'
import Company from '../models/Company.js'
import Department from '../models/Department.js'
import InterviewRound from '../models/InterviewRound.js'
import MockInterview from '../models/MockInterview.js'
import Notification from '../models/Notification.js'
import PlacementDrive from '../models/PlacementDrive.js'
import PreparationProgress from '../models/PreparationProgress.js'
import PreparationResource from '../models/PreparationResource.js'
import StudentProfile from '../models/StudentProfile.js'
import User from '../models/User.js'
import { connectDatabase, disconnectDatabase } from '../config/db.js'

const models = [
  Announcement,
  Application,
  AttendanceSession,
  AuditLog,
  Company,
  Department,
  InterviewRound,
  MockInterview,
  Notification,
  PlacementDrive,
  PreparationProgress,
  PreparationResource,
  StudentProfile,
  User
]

async function createIndexes() {
  const connected = await connectDatabase()
  if (!connected) throw new Error('MONGO_URI or MONGODB_URI is required to create database indexes.')

  try {
    for (const model of models) {
      await model.createIndexes()
    }
    console.info(JSON.stringify({ event: 'database_indexes_created', modelCount: models.length }))
  } finally {
    await disconnectDatabase()
  }
}

createIndexes().catch((error) => {
  console.error(JSON.stringify({
    event: 'database_index_setup_failed',
    errorName: error.name || 'Error',
    code: error.code || 'UNKNOWN'
  }))
  process.exitCode = 1
})
