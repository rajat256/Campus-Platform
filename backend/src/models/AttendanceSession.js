import mongoose from 'mongoose'

const attendanceSessionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120
  },
  sessionDate: {
    type: Date,
    required: true,
    index: true
  },
  closesAt: {
    type: Date,
    required: true
  },
  codeHash: {
    type: String,
    required: true,
    unique: true,
    select: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  attendance: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rollNumber: {
      type: String,
      required: true
    },
    markedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, { timestamps: true })

attendanceSessionSchema.index({ createdBy: 1, sessionDate: -1, _id: -1 })
attendanceSessionSchema.index({ 'attendance.student': 1, sessionDate: -1 })
attendanceSessionSchema.index({ closesAt: 1 })

export default mongoose.model('AttendanceSession', attendanceSessionSchema)
