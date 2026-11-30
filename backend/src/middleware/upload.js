import multer from 'multer'

const memoryStorage = multer.memoryStorage()

const ALLOWED_RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

function unsupportedFileType(message) {
  const error = new Error(message)
  error.status = 400
  return error
}

export const uploadResume = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_RESUME_TYPES.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(unsupportedFileType('Invalid resume format. Only PDF and Word documents are permitted.'))
    }
  }
})

export const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(unsupportedFileType('Invalid image format. Only JPEG, PNG, and WebP are permitted.'))
    }
  }
})

export const uploadCoverLetter = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_RESUME_TYPES.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(unsupportedFileType('Invalid cover-letter format. Only PDF and Word documents are permitted.'))
    }
  }
})

export default { uploadResume, uploadImage, uploadCoverLetter }
