import mongoose from 'mongoose'

const placementDriveSchema = new mongoose.Schema({
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  employmentType: {
    type: String,
    enum: ['Full-time', 'Internship', 'Internship + PPO', 'Contract'],
    default: 'Full-time'
  },
  jobLocation: { type: String, default: 'Multiple Locations' },
  ctc: {
    minLpa: { type: Number, default: 0 },
    maxLpa: { type: Number, default: 0 },
    stipendPerMonth: { type: Number, default: 0 },
    breakdownText: { type: String, default: '' }
  },
  applicationStartDate: { type: Date, default: Date.now },
  deadline: { type: Date, required: true },
  driveDate: { type: Date },
  eligibility: {
    minimumCgpa: { type: Number, min: 0.0, max: 10.0, default: 6.0 },
    maximumBacklogs: { type: Number, min: 0, default: 0 },
    allowedBranches: [{ type: String, trim: true }],
    departments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
    graduationBatches: [{ type: Number }],
    requiredSkills: [{ type: String, trim: true }],
    additionalCriteria: { type: String }
  },
  selectionProcess: [{
    stepNumber: { type: Number },
    name: { type: String },
    description: { type: String }
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'open', 'closed', 'cancelled'],
    default: 'draft'
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  publishedAt: { type: Date },
  closedAt: { type: Date },
  archivedAt: { type: Date, default: null }
}, { timestamps: true })

placementDriveSchema.index({ archivedAt: 1, createdAt: -1, _id: -1 })
placementDriveSchema.index({ status: 1, archivedAt: 1, createdAt: -1, _id: -1 })
placementDriveSchema.index({ company: 1, archivedAt: 1, createdAt: -1, _id: -1 })
placementDriveSchema.index({ company: 1, createdAt: -1, _id: -1 })
placementDriveSchema.index({ status: 1, archivedAt: 1, deadline: 1, _id: 1 })
placementDriveSchema.index({ status: 1, deadline: 1 })

export default mongoose.model('PlacementDrive', placementDriveSchema)
