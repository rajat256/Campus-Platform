import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['student', 'placement_officer', 'faculty_mentor', 'recruiter', 'admin'],
      default: 'student',
      index: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    passwordResetToken: {
      type: String,
      select: false,
    },
    passwordResetExpires: {
      type: Date,
      select: false,
    },
    mfaEnabled: {
      type: Boolean,
      default: false
    },
    mfaMethod: {
      type: String,
      enum: ['authenticator', 'email'],
      default: 'authenticator'
    },
    mfaSecret: {
      type: String,
      select: false
    },
    pendingMfaSecret: {
      type: String,
      select: false
    },
    pendingMfaMethod: {
      type: String,
      enum: ['authenticator', 'email'],
      select: false
    },
    pendingMfaEmailCodeHash: {
      type: String,
      select: false
    },
    pendingMfaEmailCodeExpiresAt: {
      type: Date,
      select: false
    },
    mfaEmailCodeHash: {
      type: String,
      select: false
    },
    mfaEmailCodeExpiresAt: {
      type: Date,
      select: false
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1, createdAt: -1, _id: -1 });
userSchema.index({ role: 1, isActive: 1, name: 1, _id: 1 });

const User = mongoose.model('User', userSchema);

export default User;
