import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PlacementDrive',
      required: true,
      index: true,
    },
    profileSnapshot: {
      cgpa: Number,
      activeBacklogs: Number,
      departmentCode: String,
      branch: String,
      graduationBatch: Number,
      resumeUrl: String,
    },
    coverNote: {
      type: String,
      trim: true,
    },
    coverLetter: {
      url: { type: String, default: null },
      fileName: { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },
    resumeUsedUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'applied',
        'under_review',
        'shortlisted',
        'assessment_scheduled',
        'technical_interview',
        'hr_interview',
        'selected',
        'rejected',
        'withdrawn',
      ],
      default: 'applied',
      index: true,
    },
    currentRoundNumber: {
      type: Number,
      default: 0,
    },
    statusHistory: [
      {
        status: {
          type: String,
          required: true,
        },
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        remarks: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    rejectionReason: String,
    withdrawnReason: String,
    appliedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ student: 1, drive: 1 }, { unique: true });
applicationSchema.index({ drive: 1, status: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
