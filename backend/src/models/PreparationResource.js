import mongoose from 'mongoose';

const preparationResourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'dsa',
        'javascript',
        'react',
        'node',
        'express',
        'mongodb',
        'dbms',
        'os',
        'cn',
        'oops',
        'aptitude',
        'hr',
        'system_design',
      ],
    },
    topic: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    contentType: {
      type: String,
      enum: ['article', 'video', 'practice_questions', 'cheat_sheet'],
      default: 'article',
    },
    externalUrl: {
      type: String,
      trim: true,
    },
    markdownContent: {
      type: String,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    estimatedMinutes: {
      type: Number,
      default: 15,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

preparationResourceSchema.index({ isActive: 1, category: 1, title: 1, _id: 1 });

const PreparationResource = mongoose.model('PreparationResource', preparationResourceSchema);

export default PreparationResource;
