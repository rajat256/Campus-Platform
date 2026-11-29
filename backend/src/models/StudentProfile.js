import mongoose from 'mongoose'

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    collegeName: {
      type: String,
      default: 'Engineering College',
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
      index: true,
    },
    branch: {
      type: String,
      required: true,
      trim: true,
    },
    graduationBatch: {
      type: Number,
      required: true,
      index: true,
    },
    currentSemester: {
      type: Number,
      min: 1,
      max: 10,
      default: 6,
    },
    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0,
    },
    activeBacklogs: {
      type: Number,
      min: 0,
      default: 0,
    },
    historicalBacklogs: {
      type: Number,
      min: 0,
      default: 0,
    },
    isAcademicVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    programmingLanguages: [
      {
        type: String,
        trim: true,
      },
    ],
    projects: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          trim: true,
        },
        techStack: [
          {
            type: String,
            trim: true,
          },
        ],
        liveUrl: {
          type: String,
          trim: true,
        },
        githubUrl: {
          type: String,
          trim: true,
        },
      },
    ],
    certifications: [
      {
        title: {
          type: String,
          trim: true,
        },
        issuer: {
          type: String,
          trim: true,
        },
        issueDate: {
          type: Date,
        },
        credentialUrl: {
          type: String,
          trim: true,
        },
        credentialId: {
          type: String,
          trim: true,
        },
      },
    ],
    internships: [
      {
        company: {
          type: String,
          required: true,
          trim: true,
          maxlength: 120
        },
        role: {
          type: String,
          required: true,
          trim: true,
          maxlength: 120
        },
        location: {
          type: String,
          trim: true,
          maxlength: 120
        },
        startDate: {
          type: Date,
          required: true
        },
        endDate: {
          type: Date,
          default: null
        },
        isCurrent: {
          type: Boolean,
          default: false
        },
        stipend: {
          type: Number,
          min: 0,
          default: null
        },
        hasPpo: {
          type: Boolean,
          default: false
        },
        description: {
          type: String,
          trim: true,
          maxlength: 2000
        },
        supervisorName: {
          type: String,
          trim: true,
          maxlength: 120
        },
        supervisorFeedback: {
          type: String,
          trim: true,
          maxlength: 2000
        },
        completionStatus: {
          type: String,
          enum: ['ongoing', 'completed', 'approved'],
          default: 'ongoing'
        }
      }
    ],
    experience: [
      {
        company: {
          type: String,
          trim: true,
        },
        role: {
          type: String,
          trim: true,
        },
        startDate: {
          type: Date,
        },
        endDate: {
          type: Date,
        },
        isCurrent: {
          type: Boolean,
          default: false,
        },
        description: {
          type: String,
          trim: true,
        },
      },
    ],
    githubUrl: {
      type: String,
      trim: true,
    },
    linkedinUrl: {
      type: String,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
    },
    resume: {
      url: {
        type: String,
        default: null,
      },
      publicId: {
        type: String,
        default: null,
      },
      fileName: {
        type: String,
        default: null,
      },
      uploadedAt: {
        type: Date,
        default: null,
      },
    },
    coverLetter: {
      url: { type: String, default: null },
      fileName: { type: String, default: null },
      uploadedAt: { type: Date, default: null },
    },
    readinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    careerPreferences: {
      employmentTypes: [{ type: String, trim: true }],
      preferredLocations: [{ type: String, trim: true }],
      targetRoles: [{ type: String, trim: true }],
    },
  },
  {
    timestamps: true,
  }
)

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema)

export default StudentProfile
