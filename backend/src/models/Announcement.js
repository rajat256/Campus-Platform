import mongoose from 'mongoose'

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetAudience: {
    type: String,
    enum: ['all', 'students', 'officers', 'department_specific'],
    default: 'all'
  },
  targetDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
  targetBatches: [{ type: Number }],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  attachments: [{ name: String, url: String }],
  expiresAt: { type: Date },
  createdAt: { type: Date, default: Date.now, index: true }
})

export default mongoose.model('Announcement', announcementSchema)
