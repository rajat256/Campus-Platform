import mongoose from 'mongoose';

const preparationProgressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PreparationResource',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    isBookmarked: {
      type: Boolean,
      default: false,
    },
    practiceScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    personalNotes: {
      type: String,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

preparationProgressSchema.index({ student: 1, resource: 1 }, { unique: true });

const PreparationProgress = mongoose.model('PreparationProgress', preparationProgressSchema);

export default PreparationProgress;
