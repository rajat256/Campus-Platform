import mongoose from 'mongoose'

const interviewRoundSchema = new mongoose.Schema({
  drive: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PlacementDrive',
    required: true,
    index: true,
  },
  roundNumber: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['aptitude', 'coding', 'technical', 'managerial', 'hr', 'group_discussion'],
    default: 'technical',
  },
  scheduledDate: {
    type: Date,
    required: true,
  },
  venueOrMeetingUrl: {
    type: String,
  },
  instructions: {
    type: String,
  },
  candidates: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    attendance: {
      type: String,
      enum: ['pending', 'present', 'absent'],
      default: 'pending',
    },
    result: {
      type: String,
      enum: ['pending', 'qualified', 'eliminated'],
      default: 'pending',
    },
    score: {
      type: Number,
      default: null,
    },
    feedback: {
      type: String,
    },
  }],
  isCompleted: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
  },
}, { timestamps: true })

interviewRoundSchema.index({ drive: 1, roundNumber: 1 }, { unique: true })

export default mongoose.model('InterviewRound', interviewRoundSchema)
